"""
MediFlow API v1 Master Router
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Mounts all modular REST API routers under /api/v1 prefix with consistent tagging.
"""

from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth,
    hospitals,
    doctors,
    patients,
    appointments,
    medical_records,
    admissions,
    billing,
    pharmacy,
    laboratory,
    quality,
    subscriptions,
    notifications,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(hospitals.router, tags=["Hospitals & Departments"])
api_router.include_router(doctors.router, tags=["Doctors & Staff"])
api_router.include_router(patients.router, tags=["Patients & Duplicate Prevention"])
api_router.include_router(appointments.router, tags=["Appointments & Waiting Time"])
api_router.include_router(medical_records.router, tags=["Electronic Medical Records"])
api_router.include_router(admissions.router, tags=["Inpatient Wards & Beds"])
api_router.include_router(billing.router, tags=["Billing & Payments"])
api_router.include_router(pharmacy.router, tags=["Pharmacy Formulary & Inventory"])
api_router.include_router(laboratory.router, tags=["Laboratory Diagnostics"])
api_router.include_router(quality.router, tags=["Total Quality Management (TQM)"])
api_router.include_router(subscriptions.router, tags=["SaaS Subscriptions"])
api_router.include_router(notifications.router, tags=["Notifications, Search & Help"])
