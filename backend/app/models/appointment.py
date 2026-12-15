"""
MediFlow Appointment Management and Waiting Time Tracking Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models clinical consultations and critical waiting-time timestamps.
Waiting-time tracking provides real operational data to feed TQM CTQ metrics,
Pareto charts, and PDCA continuous improvement cycles.
"""

import enum
from sqlalchemy import Column, String, ForeignKey, Text, DateTime, Float, Enum as SQLEnum
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase


class AppointmentStatus(str, enum.Enum):
    SCHEDULED = "SCHEDULED"
    CONFIRMED = "CONFIRMED"
    CHECKED_IN = "CHECKED_IN"
    IN_CONSULTATION = "IN_CONSULTATION"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    NO_SHOW = "NO_SHOW"


class Appointment(TenantModelBase):
    """Clinical consultation appointment with full operational timestamp lifecycle."""
    __tablename__ = "appointments"

    appointment_number = Column(String(50), nullable=False, unique=True, index=True)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    doctor_id = Column(String(36), ForeignKey("doctors.id", ondelete="RESTRICT"), nullable=False, index=True)
    department_id = Column(String(36), ForeignKey("departments.id", ondelete="RESTRICT"), nullable=False, index=True)

    scheduled_date = Column(String(20), nullable=False, index=True)  # YYYY-MM-DD
    time_slot = Column(String(20), nullable=False, index=True)       # e.g., "10:30"
    reason_for_visit = Column(Text, nullable=True)
    status = Column(
        SQLEnum(AppointmentStatus, native_enum=False, length=50),
        default=AppointmentStatus.SCHEDULED,
        nullable=False,
        index=True
    )
    cancellation_reason = Column(Text, nullable=True)

    # Operational Waiting Time Tracking Timestamps (TQM Core Metric)
    scheduled_datetime = Column(DateTime(timezone=True), nullable=True)
    arrival_datetime = Column(DateTime(timezone=True), nullable=True)
    check_in_datetime = Column(DateTime(timezone=True), nullable=True)
    consultation_start_datetime = Column(DateTime(timezone=True), nullable=True)
    consultation_end_datetime = Column(DateTime(timezone=True), nullable=True)
    
    # Waiting time in minutes (arrival/check-in to consultation start)
    waiting_time_minutes = Column(Float, nullable=True, default=0.0)
    # Consultation duration in minutes (start to end)
    consultation_duration_minutes = Column(Float, nullable=True, default=0.0)

    notes = Column(Text, nullable=True)

    patient = relationship("Patient", back_populates="appointments")
    doctor = relationship("Doctor", back_populates="appointments")
    department = relationship("Department", back_populates="appointments")
    medical_record = relationship("MedicalRecord", back_populates="appointment", uselist=False)
