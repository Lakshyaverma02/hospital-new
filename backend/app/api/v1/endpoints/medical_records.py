"""
MediFlow Electronic Medical Records (EMR) Clinical Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Handles physician encounters, vital signs, prescriptions, and legal clinical amendments.
Strictly preserves medico-legal integrity via append-only amendment histories.
"""

from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.deps import get_current_active_user, require_roles, get_tenant_hospital_id
from app.models.user import User, UserRole
from app.models.doctor import Doctor
from app.models.patient import Patient
from app.models.medical_record import (
    MedicalRecord,
    ClinicalAmendment,
    VitalSign,
    Prescription,
    PrescriptionItem
)
from app.schemas.medical_record import (
    MedicalRecordResponse,
    MedicalRecordCreate,
    ClinicalAmendmentCreate,
    ClinicalAmendmentResponse,
    VitalSignCreate,
    VitalSignResponse
)

router = APIRouter()


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


async def generate_record_number(db: AsyncSession, hospital_id: str) -> str:
    """Generate unique clinical record identifier e.g., EMR-2026-0001."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(func.count(MedicalRecord.id)).where(MedicalRecord.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"EMR-{now.year}-{(count + 1):04d}"


async def generate_rx_number(db: AsyncSession, hospital_id: str) -> str:
    """Generate unique prescription number e.g., RX-2026-0001."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(func.count(Prescription.id)).where(Prescription.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"RX-{now.year}-{(count + 1):04d}"


@router.get("/medical-records/patient/{patient_id}", response_model=List[MedicalRecordResponse])
async def get_patient_medical_history(
    patient_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Retrieve chronologically sorted medical consultation records for a patient."""
    result = await db.execute(
        select(MedicalRecord)
        .options(
            selectinload(MedicalRecord.prescriptions).selectinload(Prescription.items),
            selectinload(MedicalRecord.amendments)
        )
        .where(
            (MedicalRecord.patient_id == patient_id),
            MedicalRecord.hospital_id == hospital_id,
            MedicalRecord.is_active == True
        )
        .order_by(MedicalRecord.consultation_date.desc())
    )
    return [MedicalRecordResponse.model_validate(rec) for rec in result.scalars().all()]


@router.get("/medical-records/{record_id}", response_model=MedicalRecordResponse)
async def get_medical_record(
    record_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Retrieve detailed consultation record with prescriptions and amendment history."""
    result = await db.execute(
        select(MedicalRecord)
        .options(
            selectinload(MedicalRecord.prescriptions).selectinload(Prescription.items),
            selectinload(MedicalRecord.amendments)
        )
        .where(MedicalRecord.id == record_id, MedicalRecord.hospital_id == hospital_id)
    )
    rec = result.scalars().first()
    if not rec:
        raise HTTPException(status_code=404, detail="Medical record not found.")
    return MedicalRecordResponse.model_validate(rec)


@router.post(
    "/medical-records",
    response_model=MedicalRecordResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[require_roles(UserRole.DOCTOR, UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def create_medical_record(
    rec_in: MedicalRecordCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """
    Document a new clinical encounter, diagnostic impressions, treatment plan,
    and associated pharmaceutical prescriptions.
    """
    # Resolve attending doctor
    doc_res = await db.execute(select(Doctor).where(Doctor.user_id == current_user.id))
    doctor = doc_res.scalars().first()
    if not doctor and current_user.role == UserRole.DOCTOR:
        raise HTTPException(status_code=403, detail="Physician profile not found for user.")
    
    doctor_id = doctor.id if doctor else "DOC-DEFAULT"

    record_num = await generate_record_number(db, hospital_id)

    record = MedicalRecord(
        hospital_id=hospital_id,
        record_number=record_num,
        patient_id=rec_in.patient_id,
        doctor_id=doctor_id,
        appointment_id=rec_in.appointment_id,
        chief_complaint=rec_in.chief_complaint,
        history_of_present_illness=rec_in.history_of_present_illness,
        examination_notes=rec_in.examination_notes,
        diagnosis_icd10=rec_in.diagnosis_icd10,
        diagnosis_description=rec_in.diagnosis_description,
        secondary_diagnoses=rec_in.secondary_diagnoses,
        treatment_plan=rec_in.treatment_plan,
        dietary_advice=rec_in.dietary_advice,
        follow_up_date=rec_in.follow_up_date,
        is_signed=False,
        is_active=True
    )
    db.add(record)
    await db.flush()

    # Process Prescriptions if provided
    if rec_in.prescriptions:
        for rx_in in rec_in.prescriptions:
            rx_num = await generate_rx_number(db, hospital_id)
            prescription = Prescription(
                hospital_id=hospital_id,
                prescription_number=rx_num,
                medical_record_id=record.id,
                patient_id=rec_in.patient_id,
                doctor_id=doctor_id,
                status="ACTIVE",
                notes=rx_in.notes
            )
            db.add(prescription)
            await db.flush()

            for item_in in rx_in.items:
                rx_item = PrescriptionItem(
                    hospital_id=hospital_id,
                    prescription_id=prescription.id,
                    medicine_id=item_in.medicine_id,
                    medicine_name=item_in.medicine_name,
                    dosage=item_in.dosage,
                    frequency=item_in.frequency,
                    duration_days=item_in.duration_days,
                    instructions=item_in.instructions,
                    quantity_prescribed=item_in.quantity_prescribed,
                    quantity_dispensed=0
                )
                db.add(rx_item)

    await db.commit()
    return await get_medical_record(record.id, db, hospital_id)


@router.post(
    "/medical-records/{record_id}/sign",
    response_model=MedicalRecordResponse,
    dependencies=[require_roles(UserRole.DOCTOR, UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def sign_medical_record(
    record_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """
    Sign and lock clinical record with physician attestation timestamp.
    Once signed, any modifications must go through append-only clinical amendments.
    """
    result = await db.execute(
        select(MedicalRecord).where(MedicalRecord.id == record_id, MedicalRecord.hospital_id == hospital_id)
    )
    rec = result.scalars().first()
    if not rec:
        raise HTTPException(status_code=404, detail="Medical record not found.")

    if rec.is_signed:
        raise HTTPException(status_code=400, detail="This medical record is already signed.")

    rec.is_signed = True
    rec.signed_at = utc_now()
    rec.signed_by_id = current_user.id
    await db.commit()
    return await get_medical_record(record_id, db, hospital_id)


@router.post(
    "/medical-records/{record_id}/amend",
    response_model=ClinicalAmendmentResponse,
    dependencies=[require_roles(UserRole.DOCTOR, UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def add_clinical_amendment(
    record_id: str,
    amend_in: ClinicalAmendmentCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """
    Append-only legal amendment log.
    Preserves historical documentation while permitting signed clinical notes to be formally updated.
    """
    result = await db.execute(
        select(MedicalRecord).where(MedicalRecord.id == record_id, MedicalRecord.hospital_id == hospital_id)
    )
    rec = result.scalars().first()
    if not rec:
        raise HTTPException(status_code=404, detail="Medical record not found.")

    previous_content = f"Diagnosis: {rec.diagnosis_description}\nTreatment Plan: {rec.treatment_plan}"

    amendment = ClinicalAmendment(
        hospital_id=hospital_id,
        medical_record_id=rec.id,
        amended_by_id=current_user.id,
        reason_for_amendment=amend_in.reason_for_amendment,
        previous_content=previous_content,
        amended_content=amend_in.amended_content,
        amended_at=utc_now()
    )
    db.add(amendment)
    await db.commit()
    await db.refresh(amendment)
    return ClinicalAmendmentResponse.model_validate(amendment)


# ==============================================================================
# Vital Signs Endpoints
# ==============================================================================

@router.post("/vitals", response_model=VitalSignResponse, status_code=status.HTTP_201_CREATED)
async def record_vital_signs(
    vital_in: VitalSignCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """Record patient physiological vitals with automatic BMI calculation."""
    # BMI calculation: weight (kg) / [height (m)]^2
    bmi = None
    if vital_in.weight_kg and vital_in.height_cm and vital_in.height_cm > 0:
        height_m = vital_in.height_cm / 100.0
        bmi = round(vital_in.weight_kg / (height_m * height_m), 1)

    vitals = VitalSign(
        hospital_id=hospital_id,
        patient_id=vital_in.patient_id,
        recorded_by_id=current_user.id,
        systolic_bp=vital_in.systolic_bp,
        diastolic_bp=vital_in.diastolic_bp,
        heart_rate=vital_in.heart_rate,
        temperature_f=vital_in.temperature_f,
        respiratory_rate=vital_in.respiratory_rate,
        oxygen_saturation=vital_in.oxygen_saturation,
        height_cm=vital_in.height_cm,
        weight_kg=vital_in.weight_kg,
        bmi=bmi,
        blood_glucose_random=vital_in.blood_glucose_random
    )
    db.add(vitals)
    await db.commit()
    await db.refresh(vitals)
    return VitalSignResponse.model_validate(vitals)


@router.get("/vitals/{patient_id}", response_model=List[VitalSignResponse])
async def get_patient_vitals_history(
    patient_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Retrieve historical vitals observations for patient monitoring charts."""
    result = await db.execute(
        select(VitalSign)
        .where(VitalSign.patient_id == patient_id, VitalSign.hospital_id == hospital_id)
        .order_by(VitalSign.recorded_at.desc())
    )
    return [VitalSignResponse.model_validate(v) for v in result.scalars().all()]
