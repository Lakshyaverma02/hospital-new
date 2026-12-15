"""
MediFlow Notification and Audit Trail Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models real-time user notification queues and an immutable
access audit log for sensitive clinical activities (HIPAA / DPDP Act compliance).
"""

from sqlalchemy import Column, String, ForeignKey, Text, Boolean, DateTime, JSON
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase, ModelBase, utc_now


class Notification(TenantModelBase):
    """User-targeted operational and clinical alerts."""
    __tablename__ = "notifications"

    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String(50), default="INFO", nullable=False)
    # Types: APPOINTMENT, LAB_RESULT, INVENTORY_ALERT, QUALITY_DEFECT, BILLING, SYSTEM
    is_read = Column(Boolean, default=False, nullable=False, index=True)
    action_url = Column(String(255), nullable=True)

    user = relationship("User")


class AuditLog(TenantModelBase):
    """
    Immutable regulatory audit log.
    Records every critical data access, clinical update, and security event.
    """
    __tablename__ = "audit_logs"

    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    action = Column(String(50), nullable=False, index=True) # CREATE, READ, UPDATE, DELETE, MERGE, SIGN, EXPORT
    entity_type = Column(String(100), nullable=False, index=True) # Patient, MedicalRecord, Invoice, etc.
    entity_id = Column(String(36), nullable=False, index=True)
    ip_address = Column(String(45), nullable=True)
    details = Column(JSON, nullable=True)

    user = relationship("User")
