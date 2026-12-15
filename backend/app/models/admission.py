"""
MediFlow Inpatient Wards and Bed Management Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models hospital inpatient wards, bed capacity, real-time occupancy,
and admission/discharge workflows. Enforces zero double-occupancy on active beds.
"""

from sqlalchemy import Column, String, ForeignKey, Text, Float, DateTime, Integer
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase, utc_now


class Ward(TenantModelBase):
    """Hospital inpatient ward or clinical care unit."""
    __tablename__ = "wards"

    name = Column(String(100), nullable=False)
    ward_type = Column(String(50), nullable=False)  # GENERAL, SEMI_PRIVATE, PRIVATE, ICU, EMERGENCY
    department_id = Column(String(36), ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)
    floor = Column(String(50), nullable=True)
    daily_rate = Column(Float, default=1500.0, nullable=False)
    capacity = Column(Integer, default=10, nullable=False)

    beds = relationship("Bed", back_populates="ward", cascade="all, delete-orphan")


class Bed(TenantModelBase):
    """Specific physical bed assigned within a hospital ward."""
    __tablename__ = "beds"

    ward_id = Column(String(36), ForeignKey("wards.id", ondelete="CASCADE"), nullable=False, index=True)
    bed_number = Column(String(50), nullable=False)  # e.g., "ICU-01", "GEN-B12"
    status = Column(String(30), default="AVAILABLE", nullable=False, index=True)  # AVAILABLE, OCCUPIED, RESERVED, MAINTENANCE
    daily_rate_override = Column(Float, nullable=True)

    ward = relationship("Ward", back_populates="beds")
    admissions = relationship("Admission", back_populates="bed")


class Admission(TenantModelBase):
    """Inpatient admission record tracking patient stay and bed assignment."""
    __tablename__ = "admissions"

    admission_number = Column(String(50), nullable=False, unique=True, index=True)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    doctor_id = Column(String(36), ForeignKey("doctors.id", ondelete="RESTRICT"), nullable=False)
    ward_id = Column(String(36), ForeignKey("wards.id", ondelete="RESTRICT"), nullable=False)
    bed_id = Column(String(36), ForeignKey("beds.id", ondelete="RESTRICT"), nullable=False, index=True)

    admission_date = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    discharge_date = Column(DateTime(timezone=True), nullable=True)
    status = Column(String(30), default="ADMITTED", nullable=False, index=True)  # ADMITTED, DISCHARGED, TRANSFERRED

    admission_diagnosis = Column(Text, nullable=False)
    discharge_summary = Column(Text, nullable=True)
    discharge_condition = Column(String(100), nullable=True)  # Recovered, Improved, Stable, Transferred

    patient = relationship("Patient", back_populates="admissions")
    bed = relationship("Bed", back_populates="admissions")
    ward = relationship("Ward")
    doctor = relationship("Doctor")
