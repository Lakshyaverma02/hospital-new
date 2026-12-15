"""
MediFlow Department, Doctor, and Staff Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models clinical departments, licensed medical practitioners,
and clinical support staff (nurses, receptionists, pharmacists, billing, labs).
"""

from sqlalchemy import Column, String, ForeignKey, Text, Integer, Float, JSON
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase


class Department(TenantModelBase):
    """Clinical or operational department within a hospital facility."""
    __tablename__ = "departments"

    name = Column(String(100), nullable=False)
    code = Column(String(20), nullable=False)  # e.g., CARD, NEUR, PED
    description = Column(Text, nullable=True)
    head_of_department = Column(String(150), nullable=True)
    location = Column(String(100), nullable=True)  # Wing / Floor

    doctors = relationship("Doctor", back_populates="department")
    staff_members = relationship("Staff", back_populates="department")
    appointments = relationship("Appointment", back_populates="department")


class Doctor(TenantModelBase):
    """Licensed physician or surgeon affiliated with a hospital department."""
    __tablename__ = "doctors"

    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    department_id = Column(String(36), ForeignKey("departments.id", ondelete="RESTRICT"), nullable=False)
    license_number = Column(String(100), nullable=False, unique=True)
    specialization = Column(String(150), nullable=False)
    qualification = Column(String(150), nullable=False)  # MBBS, MD, MS, DM
    years_of_experience = Column(Integer, default=0, nullable=False)
    consultation_fee = Column(Float, default=500.0, nullable=False)
    room_number = Column(String(50), nullable=True)
    bio = Column(Text, nullable=True)
    # JSON-encoded weekly availability schedule e.g., {"Monday": ["09:00-13:00", "14:00-17:00"]}
    availability_schedule = Column(JSON, nullable=True)

    user = relationship("User", back_populates="doctor_profile")
    department = relationship("Department", back_populates="doctors")
    appointments = relationship("Appointment", back_populates="doctor")
    medical_records = relationship("MedicalRecord", back_populates="doctor")


class Staff(TenantModelBase):
    """Hospital operational staff (Nurses, Receptionists, Lab Staff, Pharmacists, Billing)."""
    __tablename__ = "staff"

    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    department_id = Column(String(36), ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)
    employee_id = Column(String(50), nullable=False)
    designation = Column(String(100), nullable=False)
    shift = Column(String(50), default="MORNING", nullable=False)  # MORNING, EVENING, NIGHT, ROTATIONAL
    joining_date = Column(String(20), nullable=True)

    user = relationship("User", back_populates="staff_profile")
    department = relationship("Department", back_populates="staff_members")
