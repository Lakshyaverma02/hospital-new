"""
MediFlow ORM Models Aggregate Registry
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Exports all database models for declarative metadata discovery and Alembic migrations.
"""

from app.core.database import Base
from app.models.base import ModelBase, TenantModelBase
from app.models.tenant import Tenant
from app.models.hospital import Hospital
from app.models.user import User, UserRole
from app.models.department import Department
from app.models.doctor import Doctor
from app.models.staff import Staff
from app.models.patient import Patient, PatientMergeAudit
from app.models.appointment import Appointment, AppointmentStatus
from app.models.medical_record import MedicalRecord, ClinicalAmendment, VitalSign, Prescription, PrescriptionItem
from app.models.admission import Ward, Bed, Admission
from app.models.billing import Invoice, InvoiceItem, PatientPayment
from app.models.pharmacy import Medicine, MedicineBatch, DispensingRecord
from app.models.laboratory import LabTest, LabOrder, LabResult
from app.models.quality import FMEAAssessment, SIPOCMap, CTQRecord, QualityDefect, FishboneAnalysis, PDCACycle
from app.models.subscription import SubscriptionPlan, HospitalSubscription
from app.models.notification import Notification, AuditLog

__all__ = [
    "Base",
    "ModelBase",
    "TenantModelBase",
    "Tenant",
    "Hospital",
    "User",
    "UserRole",
    "Department",
    "Doctor",
    "Staff",
    "Patient",
    "PatientMergeAudit",
    "Appointment",
    "AppointmentStatus",
    "MedicalRecord",
    "ClinicalAmendment",
    "VitalSign",
    "Prescription",
    "PrescriptionItem",
    "Ward",
    "Bed",
    "Admission",
    "Invoice",
    "InvoiceItem",
    "PatientPayment",
    "Medicine",
    "MedicineBatch",
    "DispensingRecord",
    "LabTest",
    "LabOrder",
    "LabResult",
    "FMEAAssessment",
    "SIPOCMap",
    "CTQRecord",
    "QualityDefect",
    "FishboneAnalysis",
    "PDCACycle",
    "SubscriptionPlan",
    "HospitalSubscription",
    "Notification",
    "AuditLog",
]
