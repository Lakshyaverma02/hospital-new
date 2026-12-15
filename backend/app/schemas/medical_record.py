"""
MediFlow Electronic Medical Records and Clinical Encounter Schemas
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class VitalSignBase(BaseModel):
    systolic_bp: Optional[int] = Field(None, ge=40, le=300)
    diastolic_bp: Optional[int] = Field(None, ge=20, le=200)
    heart_rate: Optional[int] = Field(None, ge=30, le=250)
    temperature_f: Optional[float] = Field(None, ge=90.0, le=110.0)
    respiratory_rate: Optional[int] = Field(None, ge=5, le=60)
    oxygen_saturation: Optional[float] = Field(None, ge=50.0, le=100.0)
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    blood_glucose_random: Optional[float] = None


class VitalSignCreate(VitalSignBase):
    patient_id: str


class VitalSignResponse(VitalSignBase):
    id: str
    patient_id: str
    hospital_id: str
    recorded_by_id: Optional[str] = None
    recorded_at: datetime
    bmi: Optional[float] = None

    class Config:
        from_attributes = True


class PrescriptionItemBase(BaseModel):
    medicine_id: Optional[str] = None
    medicine_name: str
    dosage: str
    frequency: str
    duration_days: int = 5
    instructions: Optional[str] = None
    quantity_prescribed: int = 10


class PrescriptionItemResponse(PrescriptionItemBase):
    id: str
    quantity_dispensed: int

    class Config:
        from_attributes = True


class PrescriptionCreate(BaseModel):
    items: List[PrescriptionItemBase]
    notes: Optional[str] = None


class PrescriptionResponse(BaseModel):
    id: str
    prescription_number: str
    medical_record_id: str
    patient_id: str
    doctor_id: str
    hospital_id: str
    status: str
    notes: Optional[str] = None
    items: List[PrescriptionItemResponse] = []

    class Config:
        from_attributes = True


class ClinicalAmendmentCreate(BaseModel):
    amended_content: str = Field(..., min_length=5)
    reason_for_amendment: str = Field(..., min_length=10)


class ClinicalAmendmentResponse(BaseModel):
    id: str
    medical_record_id: str
    amended_by_id: str
    reason_for_amendment: str
    previous_content: str
    amended_content: str
    amended_at: datetime

    class Config:
        from_attributes = True


class MedicalRecordCreate(BaseModel):
    patient_id: str
    appointment_id: Optional[str] = None
    chief_complaint: str = Field(..., min_length=2)
    history_of_present_illness: Optional[str] = None
    examination_notes: Optional[str] = None
    diagnosis_icd10: Optional[str] = None
    diagnosis_description: str = Field(..., min_length=2)
    secondary_diagnoses: Optional[str] = None
    treatment_plan: str = Field(..., min_length=2)
    dietary_advice: Optional[str] = None
    follow_up_date: Optional[str] = None
    prescriptions: Optional[List[PrescriptionCreate]] = None


class MedicalRecordResponse(BaseModel):
    id: str
    record_number: str
    patient_id: str
    doctor_id: str
    appointment_id: Optional[str] = None
    hospital_id: str
    consultation_date: datetime
    chief_complaint: str
    history_of_present_illness: Optional[str] = None
    examination_notes: Optional[str] = None
    diagnosis_icd10: Optional[str] = None
    diagnosis_description: str
    secondary_diagnoses: Optional[str] = None
    treatment_plan: str
    dietary_advice: Optional[str] = None
    follow_up_date: Optional[str] = None
    is_signed: bool
    signed_at: Optional[datetime] = None
    prescriptions: List[PrescriptionResponse] = []
    amendments: List[ClinicalAmendmentResponse] = []

    class Config:
        from_attributes = True
