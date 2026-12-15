"""
MediFlow Hospital and Department Schemas
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


class HospitalBase(BaseModel):
    code: str = Field(..., max_length=50)
    name: str = Field(..., min_length=2, max_length=200)
    tagline: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: str = "India"
    postal_code: Optional[str] = None
    phone: str
    emergency_phone: Optional[str] = None
    email: EmailStr
    website: Optional[str] = None
    accreditation: Optional[str] = "NABH / JCI Accredited"
    license_number: Optional[str] = None
    logo_url: Optional[str] = None


class HospitalCreate(HospitalBase):
    tenant_id: Optional[str] = None


class HospitalUpdate(BaseModel):
    name: Optional[str] = None
    tagline: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    phone: Optional[str] = None
    emergency_phone: Optional[str] = None
    email: Optional[EmailStr] = None
    website: Optional[str] = None
    accreditation: Optional[str] = None


class HospitalResponse(HospitalBase):
    id: str
    tenant_id: str
    is_active: bool

    class Config:
        from_attributes = True


class DepartmentBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    code: str = Field(..., min_length=2, max_length=20)
    description: Optional[str] = None
    head_of_department: Optional[str] = None
    location: Optional[str] = None


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    head_of_department: Optional[str] = None
    location: Optional[str] = None
    is_active: Optional[bool] = None


class DepartmentResponse(DepartmentBase):
    id: str
    hospital_id: str
    is_active: bool

    class Config:
        from_attributes = True
