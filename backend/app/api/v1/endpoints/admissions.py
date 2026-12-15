"""
MediFlow Inpatient Wards, Bed Allocation, and Admission Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Manages hospital inpatient units, real-time bed capacity, patient admissions,
and discharge summaries with zero duplicate bed occupancy guarantees.
"""

from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.core.database import get_db
from app.core.deps import get_tenant_hospital_id, require_roles
from app.models.user import UserRole
from app.models.admission import Ward, Bed, Admission
from app.models.patient import Patient
from app.schemas.admission import (
    WardResponse,
    WardCreate,
    BedResponse,
    BedCreate,
    AdmissionResponse,
    AdmissionCreate,
    AdmissionDischarge
)

router = APIRouter()


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


async def generate_admission_number(db: AsyncSession, hospital_id: str) -> str:
    """Generate unique admission reference e.g., ADM-2026-0001."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(func.count(Admission.id)).where(Admission.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"ADM-{now.year}-{(count + 1):04d}"


# ==============================================================================
# Wards & Beds
# ==============================================================================

@router.get("/wards", response_model=List[WardResponse])
async def list_wards(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List inpatient wards with capacity configurations."""
    result = await db.execute(
        select(Ward).where(Ward.hospital_id == hospital_id, Ward.is_active == True)
    )
    return [WardResponse.model_validate(w) for w in result.scalars().all()]


@router.post("/wards", response_model=WardResponse, status_code=status.HTTP_201_CREATED)
async def create_ward(
    ward_in: WardCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Create a new inpatient ward."""
    ward = Ward(
        hospital_id=hospital_id,
        name=ward_in.name,
        ward_type=ward_in.ward_type,
        department_id=ward_in.department_id,
        floor=ward_in.floor,
        daily_rate=ward_in.daily_rate,
        capacity=ward_in.capacity,
        is_active=True
    )
    db.add(ward)
    await db.commit()
    await db.refresh(ward)
    return WardResponse.model_validate(ward)


@router.get("/beds", response_model=List[BedResponse])
async def list_beds(
    ward_id: Optional[str] = None,
    status_filter: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List beds and their real-time operational status (AVAILABLE, OCCUPIED, etc.)."""
    query = select(Bed).where(Bed.hospital_id == hospital_id, Bed.is_active == True)
    if ward_id:
        query = query.where(Bed.ward_id == ward_id)
    if status_filter:
        query = query.where(Bed.status == status_filter)

    result = await db.execute(query)
    return [BedResponse.model_validate(b) for b in result.scalars().all()]


@router.post("/beds", response_model=BedResponse, status_code=status.HTTP_201_CREATED)
async def add_bed(
    bed_in: BedCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Register a new inpatient bed."""
    bed = Bed(
        hospital_id=hospital_id,
        ward_id=bed_in.ward_id,
        bed_number=bed_in.bed_number,
        status="AVAILABLE",
        daily_rate_override=bed_in.daily_rate_override,
        is_active=True
    )
    db.add(bed)
    await db.commit()
    await db.refresh(bed)
    return BedResponse.model_validate(bed)


# ==============================================================================
# Inpatient Admissions
# ==============================================================================

@router.get("/admissions", response_model=List[AdmissionResponse])
async def list_admissions(
    status_filter: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List hospital inpatient admissions."""
    query = select(Admission).where(Admission.hospital_id == hospital_id, Admission.is_active == True)
    if status_filter:
        query = query.where(Admission.status == status_filter)
    result = await db.execute(query.order_by(Admission.admission_date.desc()))
    return [AdmissionResponse.model_validate(a) for a in result.scalars().all()]


@router.post("/admissions", response_model=AdmissionResponse, status_code=status.HTTP_201_CREATED)
async def admit_patient(
    adm_in: AdmissionCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Admit patient to an inpatient bed.
    Verifies that target bed is AVAILABLE and locks it to OCCUPIED status.
    """
    # Verify bed availability
    bed_res = await db.execute(
        select(Bed).where(Bed.id == adm_in.bed_id, Bed.hospital_id == hospital_id)
    )
    bed = bed_res.scalars().first()
    if not bed:
        raise HTTPException(status_code=404, detail="Selected bed not found.")

    if bed.status != "AVAILABLE":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Bed '{bed.bed_number}' is not available for admission (current status: {bed.status})."
        )

    adm_num = await generate_admission_number(db, hospital_id)

    admission = Admission(
        hospital_id=hospital_id,
        admission_number=adm_num,
        patient_id=adm_in.patient_id,
        doctor_id=adm_in.doctor_id,
        ward_id=adm_in.ward_id,
        bed_id=adm_in.bed_id,
        admission_date=utc_now(),
        status="ADMITTED",
        admission_diagnosis=adm_in.admission_diagnosis,
        is_active=True
    )
    # Mark bed as occupied
    bed.status = "OCCUPIED"

    db.add(admission)
    await db.commit()
    await db.refresh(admission)
    return AdmissionResponse.model_validate(admission)


@router.post("/admissions/{admission_id}/discharge", response_model=AdmissionResponse)
async def discharge_patient(
    admission_id: str,
    discharge_in: AdmissionDischarge,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Formally discharge patient:
    Records discharge summary and frees the assigned bed back to AVAILABLE.
    """
    result = await db.execute(
        select(Admission).where(Admission.id == admission_id, Admission.hospital_id == hospital_id)
    )
    admission = result.scalars().first()
    if not admission:
        raise HTTPException(status_code=404, detail="Admission record not found.")

    if admission.status == "DISCHARGED":
        raise HTTPException(status_code=400, detail="Patient is already discharged.")

    admission.status = "DISCHARGED"
    admission.discharge_date = utc_now()
    admission.discharge_summary = discharge_in.discharge_summary
    admission.discharge_condition = discharge_in.discharge_condition

    # Free the bed
    bed_res = await db.execute(select(Bed).where(Bed.id == admission.bed_id))
    bed = bed_res.scalars().first()
    if bed:
        bed.status = "AVAILABLE"

    await db.commit()
    await db.refresh(admission)
    return AdmissionResponse.model_validate(admission)
