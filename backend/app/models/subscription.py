"""
MediFlow SaaS Subscription and Commercial Infrastructure Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models multi-tenant SaaS tiers (Starter, Professional, Enterprise),
hospital subscription lifecycles, resource allowances, and billing history.
"""

from sqlalchemy import Column, String, ForeignKey, Text, Float, DateTime, Integer, JSON, Boolean
from sqlalchemy.orm import relationship
from app.models.base import ModelBase, utc_now


class SubscriptionPlan(ModelBase):
    """Commercial SaaS plan tier offered to healthcare facilities."""
    __tablename__ = "subscription_plans"

    name = Column(String(50), nullable=False, unique=True)  # Starter, Professional, Enterprise
    slug = Column(String(50), nullable=False, unique=True)
    description = Column(Text, nullable=False)
    
    price_monthly_inr = Column(Float, nullable=False)
    price_annual_inr = Column(Float, nullable=False)
    
    max_staff_accounts = Column(Integer, default=15, nullable=False)
    max_departments = Column(Integer, default=5, nullable=False)
    max_patients_monthly = Column(Integer, default=500, nullable=False)
    storage_limit_gb = Column(Integer, default=10, nullable=False)
    features = Column(JSON, nullable=False)  # List of enabled features/modules


class HospitalSubscription(ModelBase):
    """Active SaaS subscription agreement tied to a specific Hospital."""
    __tablename__ = "hospital_subscriptions"

    hospital_id = Column(String(36), ForeignKey("hospitals.id", ondelete="CASCADE"), unique=True, nullable=False)
    plan_id = Column(String(36), ForeignKey("subscription_plans.id", ondelete="RESTRICT"), nullable=False)

    status = Column(String(30), default="ACTIVE", nullable=False)  # ACTIVE, TRIAL, PAST_DUE, CANCELLED
    current_period_start = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    current_period_end = Column(DateTime(timezone=True), nullable=False)
    auto_renew = Column(Boolean, default=True, nullable=False)

    hospital = relationship("Hospital")
    plan = relationship("SubscriptionPlan")
