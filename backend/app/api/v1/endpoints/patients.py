"""
MediFlow Patient Management and Duplicate Detection Service
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module handles:
- Unique clinical patient ID generation (PAT-YYYYMM-XXXX)
- Multi-parameter patient search (name, MRN, phone, DOB)
- Real-time duplicate registration detection (Poka-Yoke)
- Authorized patient record merging with immutable lineage auditing
"""

import re
from datetime import datetime, timezone
from typing import List, Optional
from difflib import SequenceMatcher
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, func, update
from app.core.database import get_db
from app.core.deps import get_current_active_user, require_roles, get_tenant_hospital_id
from app.models.user import User, UserRole
from app.models.patient import Patient, PatientMergeAudit
from app.models.appointment import Appointment
from app.models.medical_record import MedicalRecord
from app.models.admission import Admission
from app.models.billing import Invoice
from app.schemas.patient import (
    PatientResponse,
    PatientCreate,
    PatientUpdate,
    DuplicateCheckRequest,
    DuplicateCheckResponse,
    DuplicateMatch,
    PatientMergeRequest
)

router = APIRouter()


def normalize_phone(phone: str) -> str:
    """Strip all non-numeric characters from phone string."""
    digits = re.sub(r"\D", "", phone or "")
    # If 12 digits starting with 91, strip country code for consistent 10-digit matching
    if len(digits) == 12 and digits.startswith("91"):
        return digits[2:]
    return digits[-10:] if len(digits) >= 10 else digits


async def generate_patient_id(db: AsyncSession, hospital_id: str) -> str:
    """Generate sequential, human-readable patient identifier e.g. PAT-2026-0001."""
    now = datetime.now(timezone.utc)
    prefix = f"PAT-{now.year}"
    result = await db.execute(
        select(func.count(Patient.id)).where(Patient.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"{prefix}-{(count + 1):04d}"


@router.get("/patients", response_model=List[PatientResponse])
async def list_patients(
    search: Optional[str] = Query(None, description="Search by Name, Patient ID, or Phone"),
    include_merged: bool = Query(False, description="Whether to include merged records"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List registered patients with debounced search, filtering out merged records by default."""
    query = select(Patient).where(
        Patient.hospital_id == hospital_id,
        Patient.is_active == True
    )

    if not include_merged:
        query = query.where(Patient.is_merged == False)

    if search:
        search_norm = normalize_phone(search)
        search_pattern = f"%{search.strip()}%"
        query = query.where(
            or_(
                Patient.patient_id.ilike(search_pattern),
                Patient.first_name.ilike(search_pattern),
                Patient.last_name.ilike(search_pattern),
                Patient.email.ilike(search_pattern),
                Patient.phone_normalized.like(f"%{search_norm}%") if search_norm else False
            )
        )

    query = query.order_by(Patient.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    return [PatientResponse.model_validate(p) for p in result.scalars().all()]


@router.get("/patients/{patient_id}", response_model=PatientResponse)
async def get_patient(
    patient_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Retrieve complete patient profile."""
    result = await db.execute(
        select(Patient).where(
            (Patient.id == patient_id) | (Patient.patient_id == patient_id),
            Patient.hospital_id == hospital_id
        )
    )
    patient = result.scalars().first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient record not found in current hospital.")
    return PatientResponse.model_validate(patient)


@router.post("/patients/check-duplicates", response_model=DuplicateCheckResponse)
async def check_duplicate_patients(
    req: DuplicateCheckRequest,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Poka-Yoke Duplicate Prevention Algorithm:
    Evaluates candidate patient details against existing hospital records using:
    1. Normalized 10-digit phone number matching
    2. Exact Date of Birth + SequenceMatcher name similarity
    """
    norm_phone = normalize_phone(req.phone)
    matches: List[DuplicateMatch] = []

    # 1. Search existing patients by normalized phone or DOB in same hospital
    query = select(Patient).where(
        Patient.hospital_id == hospital_id,
        Patient.is_merged == False,
        or_(
            Patient.phone_normalized == norm_phone,
            Patient.date_of_birth == req.date_of_birth
        )
    )
    result = await db.execute(query)
    candidates = result.scalars().all()

    req_full_name = f"{req.first_name.strip()} {req.last_name.strip()}".lower()

    for cand in candidates:
        cand_full_name = f"{cand.first_name.strip()} {cand.last_name.strip()}".lower()
        name_sim = SequenceMatcher(None, req_full_name, cand_full_name).ratio()

        # Check Phone exact match
        if norm_phone and cand.phone_normalized == norm_phone:
            matches.append(DuplicateMatch(
                patient=PatientResponse.model_validate(cand),
                match_score=0.95 if name_sim > 0.6 else 0.85,
                match_reason=f"Identical phone number ({cand.phone}) with {int(name_sim*100)}% name similarity"
            ))
            continue

        # Check DOB exact match + high name similarity (> 0.75)
        if cand.date_of_birth == req.date_of_birth and name_sim >= 0.75:
            matches.append(DuplicateMatch(
                patient=PatientResponse.model_validate(cand),
                match_score=name_sim,
                match_reason=f"Matching Date of Birth ({cand.date_of_birth}) and {int(name_sim*100)}% name match"
            ))

    return DuplicateCheckResponse(
        has_potential_duplicates=len(matches) > 0,
        matches=matches
    )


@router.post("/patients", response_model=PatientResponse, status_code=status.HTTP_201_CREATED)
async def register_patient(
    patient_in: PatientCreate,
    force: bool = Query(False, description="Bypass duplicate warning after review"),
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Register a new patient with automatic MRN allocation and duplicate screening.
    """
    norm_phone = normalize_phone(patient_in.phone)

    # Unless explicitly forced, run duplicate check
    if not force:
        dup_check = await check_duplicate_patients(
            DuplicateCheckRequest(
                first_name=patient_in.first_name,
                last_name=patient_in.last_name,
                date_of_birth=patient_in.date_of_birth,
                phone=patient_in.phone
            ),
            db=db,
            hospital_id=hospital_id
        )
        if dup_check.has_potential_duplicates:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Potential duplicate patient records found. Review existing records or confirm creation."
            )

    new_patient_id = await generate_patient_id(db, hospital_id)

    patient = Patient(
        hospital_id=hospital_id,
        patient_id=new_patient_id,
        user_id=patient_in.user_id,
        first_name=patient_in.first_name.strip(),
        last_name=patient_in.last_name.strip(),
        date_of_birth=patient_in.date_of_birth,
        gender=patient_in.gender,
        phone=patient_in.phone.strip(),
        phone_normalized=norm_phone,
        email=patient_in.email,
        address=patient_in.address,
        city=patient_in.city,
        state=patient_in.state,
        postal_code=patient_in.postal_code,
        emergency_contact_name=patient_in.emergency_contact_name,
        emergency_contact_phone=patient_in.emergency_contact_phone,
        emergency_contact_relation=patient_in.emergency_contact_relation,
        blood_group=patient_in.blood_group,
        allergies=patient_in.allergies,
        chronic_conditions=patient_in.chronic_conditions,
        medical_history_summary=patient_in.medical_history_summary,
        is_merged=False,
        is_active=True
    )
    db.add(patient)
    await db.commit()
    await db.refresh(patient)
    return PatientResponse.model_validate(patient)


@router.put("/patients/{patient_id}", response_model=PatientResponse)
async def update_patient(
    patient_id: str,
    patient_in: PatientUpdate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Update patient demographic and medical profile."""
    result = await db.execute(
        select(Patient).where(
            (Patient.id == patient_id) | (Patient.patient_id == patient_id),
            Patient.hospital_id == hospital_id
        )
    )
    patient = result.scalars().first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    data = patient_in.model_dump(exclude_unset=True)
    if "phone" in data:
        data["phone_normalized"] = normalize_phone(data["phone"])

    for field, val in data.items():
        setattr(patient, field, val)

    await db.commit()
    await db.refresh(patient)
    return PatientResponse.model_validate(patient)


@router.post(
    "/patients/merge",
    response_model=PatientResponse,
    dependencies=[require_roles(UserRole.HOSPITAL_ADMIN, UserRole.RECEPTIONIST, UserRole.SUPER_ADMIN)]
)
async def merge_patients(
    req: PatientMergeRequest,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """
    Merge duplicate patient records:
    1. Re-points all historical appointments, medical records, admissions, invoices from source to target.
    2. Marks source patient as merged (is_merged = True, merged_into_id = target.id).
    3. Records full audit entry in patient_merge_audits table.
    """
    if req.source_patient_id == req.target_patient_id:
        raise HTTPException(status_code=400, detail="Source and target patient cannot be identical.")

    # Fetch source and target
    source_res = await db.execute(
        select(Patient).where(
            (Patient.id == req.source_patient_id) | (Patient.patient_id == req.source_patient_id),
            Patient.hospital_id == hospital_id
        )
    )
    source = source_res.scalars().first()

    target_res = await db.execute(
        select(Patient).where(
            (Patient.id == req.target_patient_id) | (Patient.patient_id == req.target_patient_id),
            Patient.hospital_id == hospital_id
        )
    )
    target = target_res.scalars().first()

    if not source or not target:
        raise HTTPException(status_code=404, detail="One or both patient records do not exist.")

    if source.is_merged:
        raise HTTPException(status_code=400, detail="Source patient has already been merged previously.")

    # Re-link operational records
    await db.execute(
        update(Appointment).where(Appointment.patient_id == source.id).values(patient_id=target.id)
    )
    await db.execute(
        update(MedicalRecord).where(MedicalRecord.patient_id == source.id).values(patient_id=target.id)
    )
    await db.execute(
        update(Admission).where(Admission.patient_id == source.id).values(patient_id=target.id)
    )
    await db.execute(
        update(Invoice).where(Invoice.patient_id == source.id).values(patient_id=target.id)
    )

    # Update source state
    source.is_merged = True
    source.merged_into_id = target.id

    # Create immutable audit log
    audit = PatientMergeAudit(
        hospital_id=hospital_id,
        source_patient_id=source.id,
        target_patient_id=target.id,
        merged_by_id=current_user.id,
        merge_reason=req.merge_reason
    )
    db.add(audit)

    await db.commit()
    await db.refresh(target)
    return PatientResponse.model_validate(target)
