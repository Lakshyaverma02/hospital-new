"""
MediFlow Electronic Medical Records (EMR) and Clinical Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models clinical encounters, signed medical records, append-only
clinical amendments for medico-legal compliance, vitals tracking, and prescriptions.
"""

from sqlalchemy import Column, String, ForeignKey, Text, DateTime, Float, Boolean, Integer
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase, utc_now


class MedicalRecord(TenantModelBase):
    """Authoritative clinical consultation note documented by a physician."""
    __tablename__ = "medical_records"

    record_number = Column(String(50), nullable=False, unique=True, index=True)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    doctor_id = Column(String(36), ForeignKey("doctors.id", ondelete="RESTRICT"), nullable=False, index=True)
    appointment_id = Column(String(36), ForeignKey("appointments.id", ondelete="SET NULL"), nullable=True, unique=True)

    consultation_date = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    chief_complaint = Column(Text, nullable=False)
    history_of_present_illness = Column(Text, nullable=True)
    examination_notes = Column(Text, nullable=True)

    diagnosis_icd10 = Column(String(50), nullable=True, index=True)  # ICD-10 diagnostic code
    diagnosis_description = Column(String(255), nullable=False)
    secondary_diagnoses = Column(Text, nullable=True)

    treatment_plan = Column(Text, nullable=False)
    dietary_advice = Column(Text, nullable=True)
    follow_up_date = Column(String(20), nullable=True)

    # Medico-Legal Attestation
    is_signed = Column(Boolean, default=False, nullable=False)
    signed_at = Column(DateTime(timezone=True), nullable=True)
    signed_by_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    patient = relationship("Patient", back_populates="medical_records")
    doctor = relationship("Doctor", back_populates="medical_records")
    appointment = relationship("Appointment", back_populates="medical_record")
    prescriptions = relationship("Prescription", back_populates="medical_record", cascade="all, delete-orphan")
    amendments = relationship("ClinicalAmendment", back_populates="medical_record", cascade="all, delete-orphan")


class ClinicalAmendment(TenantModelBase):
    """
    Append-only legal amendment log for signed clinical records.
    Ensures that medical notes cannot be silently altered without an audit trail.
    """
    __tablename__ = "clinical_amendments"

    medical_record_id = Column(String(36), ForeignKey("medical_records.id", ondelete="CASCADE"), nullable=False, index=True)
    amended_by_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    reason_for_amendment = Column(Text, nullable=False)
    previous_content = Column(Text, nullable=False)
    amended_content = Column(Text, nullable=False)
    amended_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    medical_record = relationship("MedicalRecord", back_populates="amendments")
    amended_by = relationship("User")


class VitalSign(TenantModelBase):
    """Quantitative physiological vitals recorded by nursing or clinical staff."""
    __tablename__ = "vital_signs"

    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    recorded_by_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    recorded_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    systolic_bp = Column(Integer, nullable=True)     # mmHg (e.g., 120)
    diastolic_bp = Column(Integer, nullable=True)    # mmHg (e.g., 80)
    heart_rate = Column(Integer, nullable=True)      # bpm (e.g., 72)
    temperature_f = Column(Float, nullable=True)     # Fahrenheit (e.g., 98.6)
    respiratory_rate = Column(Integer, nullable=True)# breaths/min
    oxygen_saturation = Column(Float, nullable=True) # SpO2 percentage (e.g., 99.0)
    height_cm = Column(Float, nullable=True)
    weight_kg = Column(Float, nullable=True)
    bmi = Column(Float, nullable=True)
    blood_glucose_random = Column(Float, nullable=True) # mg/dL

    patient = relationship("Patient", back_populates="vital_signs")
    recorded_by = relationship("User")


class Prescription(TenantModelBase):
    """Physician medication order containing multiple prescription line items."""
    __tablename__ = "prescriptions"

    prescription_number = Column(String(50), nullable=False, unique=True, index=True)
    medical_record_id = Column(String(36), ForeignKey("medical_records.id", ondelete="CASCADE"), nullable=False)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    doctor_id = Column(String(36), ForeignKey("doctors.id", ondelete="RESTRICT"), nullable=False)
    status = Column(String(30), default="ACTIVE", nullable=False)  # ACTIVE, DISPENSED, CANCELLED
    notes = Column(Text, nullable=True)

    medical_record = relationship("MedicalRecord", back_populates="prescriptions")
    items = relationship("PrescriptionItem", back_populates="prescription", cascade="all, delete-orphan")


class PrescriptionItem(TenantModelBase):
    """Individual pharmaceutical item prescribed in a prescription."""
    __tablename__ = "prescription_items"

    prescription_id = Column(String(36), ForeignKey("prescriptions.id", ondelete="CASCADE"), nullable=False, index=True)
    medicine_id = Column(String(36), ForeignKey("medicines.id", ondelete="RESTRICT"), nullable=True)
    medicine_name = Column(String(150), nullable=False)
    dosage = Column(String(100), nullable=False)       # e.g., "500 mg"
    frequency = Column(String(100), nullable=False)    # e.g., "1-0-1 (After Meals)"
    duration_days = Column(Integer, default=5, nullable=False)
    instructions = Column(Text, nullable=True)
    quantity_prescribed = Column(Integer, default=10, nullable=False)
    quantity_dispensed = Column(Integer, default=0, nullable=False)

    prescription = relationship("Prescription", back_populates="items")
