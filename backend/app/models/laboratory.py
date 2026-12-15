"""
MediFlow Laboratory Diagnostic Workflow Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models laboratory test ordering, sample collection status,
diagnostic processing, structured parameter result entry, and clinical verification.
"""

from sqlalchemy import Column, String, ForeignKey, Text, Float, DateTime, Integer
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase, utc_now


class LabTest(TenantModelBase):
    """Diagnostic test item in the hospital laboratory catalog."""
    __tablename__ = "lab_tests"

    test_code = Column(String(50), nullable=False, unique=True, index=True)  # e.g., CBC, LIPID, TSH
    test_name = Column(String(150), nullable=False)
    department_id = Column(String(36), ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)
    sample_type = Column(String(50), default="Blood", nullable=False)  # Blood, Urine, Sputum, Swab, Tissue
    price = Column(Float, default=300.0, nullable=False)
    normal_range_general = Column(String(100), nullable=True)
    unit = Column(String(30), nullable=True)  # mg/dL, g/dL, %, etc.
    turnaround_hours = Column(Integer, default=24, nullable=False)
    description = Column(Text, nullable=True)


class LabOrder(TenantModelBase):
    """Doctor's order for diagnostic laboratory tests."""
    __tablename__ = "lab_orders"

    order_number = Column(String(50), nullable=False, unique=True, index=True)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    doctor_id = Column(String(36), ForeignKey("doctors.id", ondelete="RESTRICT"), nullable=False)
    appointment_id = Column(String(36), ForeignKey("appointments.id", ondelete="SET NULL"), nullable=True)

    order_date = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    status = Column(String(30), default="ORDERED", nullable=False, index=True)
    # ORDERED, SAMPLE_COLLECTED, PROCESSING, PENDING_VERIFICATION, COMPLETED, CANCELLED
    priority = Column(String(20), default="ROUTINE", nullable=False)  # ROUTINE, URGENT, STAT
    clinical_notes = Column(Text, nullable=True)

    patient = relationship("Patient", back_populates="lab_orders")
    doctor = relationship("Doctor")
    results = relationship("LabResult", back_populates="lab_order", cascade="all, delete-orphan")


class LabResult(TenantModelBase):
    """Quantitative or qualitative laboratory test results with reference evaluation."""
    __tablename__ = "lab_results"

    lab_order_id = Column(String(36), ForeignKey("lab_orders.id", ondelete="CASCADE"), nullable=False, index=True)
    test_id = Column(String(36), ForeignKey("lab_tests.id", ondelete="RESTRICT"), nullable=False)

    parameter_name = Column(String(150), nullable=False)
    measured_value = Column(String(100), nullable=False)
    unit = Column(String(50), nullable=True)
    reference_range = Column(String(100), nullable=True)
    flag = Column(String(20), default="NORMAL", nullable=False)  # NORMAL, HIGH, LOW, CRITICAL

    verified_by_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    technician_notes = Column(Text, nullable=True)

    lab_order = relationship("LabOrder", back_populates="results")
    test = relationship("LabTest")
    verified_by = relationship("User")
