"""
MediFlow Patient Management and Duplicate Detection Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models healthcare recipients, demographic profiles,
normalized contact points, and an audit-trail backed record merging system
designed to prevent duplicate registrations and medical errors (Poka-Yoke).
"""

from datetime import datetime, timezone
from sqlalchemy import Column, String, Date, Text, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase, ModelBase, utc_now


class Patient(TenantModelBase):
    """Registered patient under a hospital tenant."""
    __tablename__ = "patients"

    patient_id = Column(String(50), nullable=False, index=True)  # Human-readable e.g., PAT-2026-0001
    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    
    first_name = Column(String(100), nullable=False, index=True)
    last_name = Column(String(100), nullable=False, index=True)
    date_of_birth = Column(String(20), nullable=False, index=True)  # YYYY-MM-DD
    gender = Column(String(20), nullable=False)  # Male, Female, Other
    
    phone = Column(String(50), nullable=False)
    phone_normalized = Column(String(20), nullable=False, index=True)  # Stripped non-digits e.g., 9876543210
    email = Column(String(255), nullable=True, index=True)
    address = Column(Text, nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    postal_code = Column(String(20), nullable=True)

    emergency_contact_name = Column(String(150), nullable=True)
    emergency_contact_phone = Column(String(50), nullable=True)
    emergency_contact_relation = Column(String(50), nullable=True)

    blood_group = Column(String(10), nullable=True)  # A+, B+, O+, AB+, etc.
    allergies = Column(Text, nullable=True)
    chronic_conditions = Column(Text, nullable=True)
    medical_history_summary = Column(Text, nullable=True)

    # Duplicate Record Management & Merging
    is_merged = Column(Boolean, default=False, nullable=False, index=True)
    merged_into_id = Column(String(36), ForeignKey("patients.id", ondelete="SET NULL"), nullable=True)

    user = relationship("User", back_populates="patient_profile")
    appointments = relationship("Appointment", back_populates="patient")
    medical_records = relationship("MedicalRecord", back_populates="patient")
    vital_signs = relationship("VitalSign", back_populates="patient")
    admissions = relationship("Admission", back_populates="patient")
    invoices = relationship("Invoice", back_populates="patient")
    lab_orders = relationship("LabOrder", back_populates="patient")


class PatientMergeAudit(TenantModelBase):
    """
    Immutable audit trail for patient record merge actions.
    Preserves historical lineage when duplicate entries are merged.
    """
    __tablename__ = "patient_merge_audits"

    source_patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False)
    target_patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False)
    merged_by_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    merge_reason = Column(Text, nullable=False)
    merged_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    source_patient = relationship("Patient", foreign_keys=[source_patient_id])
    target_patient = relationship("Patient", foreign_keys=[target_patient_id])
    merged_by = relationship("User", foreign_keys=[merged_by_id])
