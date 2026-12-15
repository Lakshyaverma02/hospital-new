"""
MediFlow Authentication and Authorization Schemas
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from typing import Optional
from pydantic import BaseModel, EmailStr, Field
from app.models.user import UserRole


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: "UserResponse"


class TokenPayload(BaseModel):
    sub: str
    role: str
    hospital_id: Optional[str] = None
    tenant_id: Optional[str] = None
    exp: int


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8)
    full_name: str = Field(..., min_length=2)
    role: UserRole = UserRole.PATIENT
    phone: Optional[str] = None
    hospital_id: Optional[str] = None


class UserResponse(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    role: UserRole
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    hospital_id: Optional[str] = None
    is_active: bool
    is_verified: bool

    class Config:
        from_attributes = True


Token.model_rebuild()
