"""
MediFlow User and Role Definitions
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module defines system actors, credentials, and Role-Based Access Control (RBAC).
"""

import enum
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from app.models.base import ModelBase


class UserRole(str, enum.Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    HOSPITAL_ADMIN = "HOSPITAL_ADMIN"
    DOCTOR = "DOCTOR"
    NURSE = "NURSE"
    RECEPTIONIST = "RECEPTIONIST"
    PHARMACIST = "PHARMACIST"
    LAB_STAFF = "LAB_STAFF"
    BILLING_STAFF = "BILLING_STAFF"
    PATIENT = "PATIENT"


class User(ModelBase):
    """Core platform user account supporting multi-tenant clinical roles."""
    __tablename__ = "users"

    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(150), nullable=False)
    role = Column(SQLEnum(UserRole, native_enum=False, length=50), nullable=False, default=UserRole.PATIENT, index=True)
    phone = Column(String(50), nullable=True, index=True)
    avatar_url = Column(String(500), nullable=True)

    # Tenant linkage: SUPER_ADMIN may have hospital_id as NULL
    hospital_id = Column(String(36), ForeignKey("hospitals.id", ondelete="SET NULL"), nullable=True, index=True)
    
    is_verified = Column(Boolean, default=True, nullable=False)
    last_login_at = Column(DateTime(timezone=True), nullable=True)

    hospital = relationship("Hospital", back_populates="users")
    doctor_profile = relationship("Doctor", back_populates="user", uselist=False)
    staff_profile = relationship("Staff", back_populates="user", uselist=False)
    patient_profile = relationship("Patient", back_populates="user", uselist=False)
