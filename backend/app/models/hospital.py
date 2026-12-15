"""
MediFlow Tenant and Hospital Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Defines SaaS Tenant accounts and Hospital instances.
A Tenant may manage one or more Hospital facilities under subscription.
"""

from sqlalchemy import Column, String, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.models.base import ModelBase


class Tenant(ModelBase):
    """SaaS Tenant account representing a healthcare operating organization."""
    __tablename__ = "tenants"

    name = Column(String(150), nullable=False)
    slug = Column(String(100), unique=True, nullable=False, index=True)
    contact_email = Column(String(255), nullable=False)
    contact_phone = Column(String(50), nullable=True)
    status = Column(String(30), default="ACTIVE", nullable=False)  # ACTIVE, SUSPENDED, TRIAL
    subscription_plan = Column(String(50), default="PROFESSIONAL", nullable=False)

    hospitals = relationship("Hospital", back_populates="tenant", cascade="all, delete-orphan")


class Hospital(ModelBase):
    """Specific Hospital or Clinic facility owned by a SaaS Tenant."""
    __tablename__ = "hospitals"

    tenant_id = Column(String(36), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)  # e.g., APEX-001
    name = Column(String(200), nullable=False)
    tagline = Column(String(255), nullable=True)
    address = Column(Text, nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    country = Column(String(100), default="India", nullable=False)
    postal_code = Column(String(20), nullable=True)
    phone = Column(String(50), nullable=False)
    emergency_phone = Column(String(50), nullable=True)
    email = Column(String(255), nullable=False)
    website = Column(String(255), nullable=True)
    accreditation = Column(String(100), default="NABH / JCI Accredited", nullable=True)
    license_number = Column(String(100), nullable=True)
    logo_url = Column(String(500), nullable=True)

    tenant = relationship("Tenant", back_populates="hospitals")
    users = relationship("User", back_populates="hospital")
