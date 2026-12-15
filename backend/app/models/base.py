"""
MediFlow Base ORM Models and Tenant Abstraction
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module defines common database mixins and base classes ensuring:
- Universal unique identifiers (UUID4 hex strings)
- Standardized UTC timestamps for clinical audit compliance
- Multi-tenant data segregation by enforcing hospital_id indexing
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Boolean, Index
from app.core.database import Base


def generate_uuid() -> str:
    """Generate a clean 32-character hexadecimal UUID string."""
    return uuid.uuid4().hex


def utc_now() -> datetime:
    """Return timezone-aware current UTC datetime."""
    return datetime.now(timezone.utc)


class ModelBase(Base):
    """Abstract base model with primary key, timestamps, and active flag."""
    __abstract__ = True

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)


class TenantModelBase(ModelBase):
    """
    Abstract base model for all hospital-tenant owned resources.
    Guarantees that any persistent clinical or operational record is tied
    to an authoritative hospital_id, preventing cross-tenant leakage.
    """
    __abstract__ = True

    hospital_id = Column(String(36), nullable=False, index=True)
