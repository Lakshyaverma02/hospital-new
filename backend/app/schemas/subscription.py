"""
MediFlow Subscription, Notification, and Search Schemas
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# ==============================================================================
# Subscription Schemas
# ==============================================================================

class SubscriptionPlanResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: str
    price_monthly_inr: float
    price_annual_inr: float
    max_staff_accounts: int
    max_departments: int
    max_patients_monthly: int
    storage_limit_gb: int
    features: List[str]

    class Config:
        from_attributes = True


class HospitalSubscriptionResponse(BaseModel):
    id: str
    hospital_id: str
    plan_id: str
    status: str
    current_period_start: datetime
    current_period_end: datetime
    auto_renew: bool
    plan: Optional[SubscriptionPlanResponse] = None

    class Config:
        from_attributes = True


class SubscriptionUpgradeRequest(BaseModel):
    plan_id: str
    billing_cycle: str = "monthly"  # monthly, annual
    payment_method_id: Optional[str] = None


# ==============================================================================
# Notification Schemas
# ==============================================================================

class NotificationResponse(BaseModel):
    id: str
    hospital_id: str
    user_id: str
    title: str
    message: str
    notification_type: str
    is_read: bool
    action_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ==============================================================================
# Global Search Schemas
# ==============================================================================

class SearchResultItem(BaseModel):
    category: str  # Patient, Doctor, Appointment, Invoice, Medicine, LabOrder
    id: str
    title: str
    subtitle: str
    status: Optional[str] = None
    url: str


class GlobalSearchResponse(BaseModel):
    query: str
    total_matches: int
    results: List[SearchResultItem]
