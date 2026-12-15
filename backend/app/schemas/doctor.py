"""
MediFlow Doctor and Staff Clinical Schemas
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from app.schemas.auth import UserResponse


class DoctorBase(BaseModel):
    department_id: str
    license_number: str = Field(..., min_length=3, max_length=100)
    specialization: str = Field(..., min_length=2, max_length=150)
    qualification: str = Field(..., min_length=2, max_length=150)
    years_of_experience: int = Field(default=0, ge=0)
    consultation_fee: float = Field(default=500.0, ge=0.0)
    room_number: Optional[str] = None
    bio: Optional[str] = None
    availability_schedule: Optional[Dict[str, Any]] = None


class DoctorCreate(DoctorBase):
    user_id: str


class DoctorUpdate(BaseModel):
    department_id: Optional[str] = None
    specialization: Optional[str] = None
    qualification: Optional[str] = None
    years_of_experience: Optional[int] = None
    consultation_fee: Optional[float] = None
    room_number: Optional[str] = None
    bio: Optional[str] = None
    availability_schedule: Optional[Dict[str, Any]] = None


class DoctorResponse(DoctorBase):
    id: str
    user_id: str
    hospital_id: str
    is_active: bool
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True


class StaffBase(BaseModel):
    department_id: Optional[str] = None
    employee_id: str = Field(..., min_length=2, max_length=50)
    designation: str = Field(..., min_length=2, max_length=100)
    shift: str = "MORNING"
    joining_date: Optional[str] = None


class StaffCreate(StaffBase):
    user_id: str


class StaffUpdate(BaseModel):
    department_id: Optional[str] = None
    designation: Optional[str] = None
    shift: Optional[str] = None
    joining_date: Optional[str] = None
    is_active: Optional[bool] = None


class StaffResponse(StaffBase):
    id: str
    user_id: str
    hospital_id: str
    is_active: bool
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True
