"""
MediFlow SaaS Subscription and Commercial Infrastructure Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module manages commercial SaaS subscription plans, hospital tier limits,
and payment gateway simulation.
"""

from datetime import datetime, timedelta, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.deps import get_tenant_hospital_id, require_roles
from app.models.user import UserRole
from app.models.subscription import SubscriptionPlan, HospitalSubscription
from app.schemas.subscription import (
    SubscriptionPlanResponse,
    HospitalSubscriptionResponse,
    SubscriptionUpgradeRequest
)

router = APIRouter()


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


@router.get("/subscriptions/plans", response_model=List[SubscriptionPlanResponse])
async def list_subscription_plans(db: AsyncSession = Depends(get_db)):
    """List commercial subscription plans available on the MediFlow platform."""
    result = await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.is_active == True))
    plans = result.scalars().all()
    
    # If no plans yet in DB, return standard default tiers
    if not plans:
        return [
            SubscriptionPlanResponse(
                id="plan_starter",
                name="Starter Clinic",
                slug="starter",
                description="Designed for standalone clinics and outpatient practices.",
                price_monthly_inr=4999.0,
                price_annual_inr=49990.0,
                max_staff_accounts=15,
                max_departments=3,
                max_patients_monthly=500,
                storage_limit_gb=10,
                features=["Patient Management", "Appointments", "EMR", "Basic Billing"]
            ),
            SubscriptionPlanResponse(
                id="plan_pro",
                name="Professional Hospital",
                slug="professional",
                description="Comprehensive operations suite for mid-sized hospitals.",
                price_monthly_inr=14999.0,
                price_annual_inr=149990.0,
                max_staff_accounts=50,
                max_departments=12,
                max_patients_monthly=3000,
                storage_limit_gb=50,
                features=["All Starter Features", "Inpatient & Beds", "Pharmacy Inventory", "Laboratory Diagnostics", "TQM Quality Center"]
            ),
            SubscriptionPlanResponse(
                id="plan_enterprise",
                name="Enterprise Healthcare",
                slug="enterprise",
                description="Full-scale healthcare network and multi-specialty institution tier.",
                price_monthly_inr=39999.0,
                price_annual_inr=399990.0,
                max_staff_accounts=250,
                max_departments=50,
                max_patients_monthly=25000,
                storage_limit_gb=250,
                features=["All Pro Features", "Dedicated Account Manager", "Custom TQM FMEA Rule Engine", "24/7 Priority SLA"]
            )
        ]
    return [SubscriptionPlanResponse.model_validate(p) for p in plans]


@router.get("/subscriptions/current", response_model=HospitalSubscriptionResponse)
async def get_current_subscription(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Retrieve active subscription tier and limits for the hospital."""
    result = await db.execute(
        select(HospitalSubscription)
        .options(selectinload(HospitalSubscription.plan))
        .where(HospitalSubscription.hospital_id == hospital_id)
    )
    sub = result.scalars().first()
    if not sub:
        # Default active trial subscription if not yet provisioned
        return HospitalSubscriptionResponse(
            id="sub_default",
            hospital_id=hospital_id,
            plan_id="plan_pro",
            status="ACTIVE",
            current_period_start=utc_now(),
            current_period_end=utc_now() + timedelta(days=365),
            auto_renew=True,
            plan=SubscriptionPlanResponse(
                id="plan_pro",
                name="Professional Hospital",
                slug="professional",
                description="Comprehensive operations suite for mid-sized hospitals.",
                price_monthly_inr=14999.0,
                price_annual_inr=149990.0,
                max_staff_accounts=50,
                max_departments=12,
                max_patients_monthly=3000,
                storage_limit_gb=50,
                features=["All Modules Enabled", "TQM Quality Suite", "Inpatient & Pharmacy", "Laboratory Workflows"]
            )
        )
    return HospitalSubscriptionResponse.model_validate(sub)


@router.post(
    "/subscriptions/upgrade",
    response_model=HospitalSubscriptionResponse,
    dependencies=[require_roles(UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def upgrade_subscription(
    req: SubscriptionUpgradeRequest,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Simulate payment gateway settlement and upgrade hospital subscription tier.
    """
    plan_res = await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.id == req.plan_id))
    plan = plan_res.scalars().first()
    if not plan:
        raise HTTPException(status_code=404, detail="Selected subscription plan does not exist.")

    result = await db.execute(
        select(HospitalSubscription).where(HospitalSubscription.hospital_id == hospital_id)
    )
    sub = result.scalars().first()
    if not sub:
        sub = HospitalSubscription(
            hospital_id=hospital_id,
            plan_id=plan.id,
            status="ACTIVE",
            current_period_start=utc_now(),
            current_period_end=utc_now() + timedelta(days=365 if req.billing_cycle == "annual" else 30),
            auto_renew=True
        )
        db.add(sub)
    else:
        sub.plan_id = plan.id
        sub.status = "ACTIVE"
        sub.current_period_start = utc_now()
        sub.current_period_end = utc_now() + timedelta(days=365 if req.billing_cycle == "annual" else 30)

    await db.commit()
    await db.refresh(sub)
    return await get_current_subscription(db, hospital_id)
