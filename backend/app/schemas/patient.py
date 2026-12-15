"""
MediFlow Patient Schemas and Duplicate Prevention System
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


class PatientBase(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    date_of_birth: str = Field(..., max_length=20)  # YYYY-MM-DD
    gender: str = Field(..., max_length=20)
    phone: str = Field(..., min_length=7, max_length=50)
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    postal_code: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    emergency_contact_relation: Optional[str] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    medical_history_summary: Optional[str] = None


class PatientCreate(PatientBase):
    user_id: Optional[str] = None


class PatientUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    postal_code: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    emergency_contact_relation: Optional[str] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    medical_history_summary: Optional[str] = None


class PatientResponse(PatientBase):
    id: str
    patient_id: str
    hospital_id: str
    phone_normalized: str
    is_merged: bool
    merged_into_id: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


class DuplicateCheckRequest(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: str
    phone: str


class DuplicateMatch(BaseModel):
    patient: PatientResponse
    match_score: float  # 0.0 to 1.0 (similarity confidence)
    match_reason: str   # "Identical normalized phone number" or "Exact name and DOB match"


class DuplicateCheckResponse(BaseModel):
    has_potential_duplicates: bool
    matches: List[DuplicateMatch]


class PatientMergeRequest(BaseModel):
    source_patient_id: str
    target_patient_id: str
    merge_reason: str = Field(..., min_length=10)
