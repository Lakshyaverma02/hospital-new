"""
MediFlow Doctor and Staff Management Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.deps import get_current_active_user, require_roles, get_tenant_hospital_id
from app.models.user import User, UserRole
from app.models.doctor import Doctor
from app.models.staff import Staff
from app.schemas.doctor import DoctorResponse, DoctorCreate, DoctorUpdate
from app.schemas.staff import StaffResponse, StaffCreate, StaffUpdate

router = APIRouter()


# ==============================================================================
# Doctor Endpoints
# ==============================================================================

@router.get("/doctors", response_model=List[DoctorResponse])
async def list_doctors(
    department_id: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List all registered medical doctors in the hospital."""
    query = select(Doctor).options(selectinload(Doctor.user)).where(
        Doctor.hospital_id == hospital_id,
        Doctor.is_active == True
    )
    if department_id:
        query = query.where(Doctor.department_id == department_id)

    result = await db.execute(query)
    doctors = result.scalars().all()
    return [DoctorResponse.model_validate(doc) for doc in doctors]


@router.get("/doctors/{doctor_id}", response_model=DoctorResponse)
async def get_doctor(
    doctor_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Retrieve full doctor profile including clinical schedule and consultation fees."""
    result = await db.execute(
        select(Doctor)
        .options(selectinload(Doctor.user))
        .where(Doctor.id == doctor_id, Doctor.hospital_id == hospital_id)
    )
    doctor = result.scalars().first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found.")
    return DoctorResponse.model_validate(doctor)


@router.post(
    "/doctors",
    response_model=DoctorResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[require_roles(UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def onboard_doctor(
    doc_in: DoctorCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Onboard a licensed doctor to the hospital facility."""
    existing_license = await db.execute(
        select(Doctor).where(Doctor.license_number == doc_in.license_number)
    )
    if existing_license.scalars().first():
        raise HTTPException(status_code=400, detail="A doctor with this license number already exists.")

    doctor = Doctor(
        hospital_id=hospital_id,
        user_id=doc_in.user_id,
        department_id=doc_in.department_id,
        license_number=doc_in.license_number,
        specialization=doc_in.specialization,
        qualification=doc_in.qualification,
        years_of_experience=doc_in.years_of_experience,
        consultation_fee=doc_in.consultation_fee,
        room_number=doc_in.room_number,
        bio=doc_in.bio,
        availability_schedule=doc_in.availability_schedule or {
            "Monday": ["09:00-13:00", "14:00-17:00"],
            "Tuesday": ["09:00-13:00", "14:00-17:00"],
            "Wednesday": ["09:00-13:00", "14:00-17:00"],
            "Thursday": ["09:00-13:00", "14:00-17:00"],
            "Friday": ["09:00-13:00", "14:00-17:00"],
        },
        is_active=True
    )
    db.add(doctor)
    await db.commit()
    await db.refresh(doctor)
    return DoctorResponse.model_validate(doctor)


# ==============================================================================
# Staff Endpoints
# ==============================================================================

@router.get("/staff", response_model=List[StaffResponse])
async def list_staff(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List clinical and administrative staff members."""
    result = await db.execute(
        select(Staff)
        .options(selectinload(Staff.user))
        .where(Staff.hospital_id == hospital_id, Staff.is_active == True)
    )
    return [StaffResponse.model_validate(s) for s in result.scalars().all()]


@router.post(
    "/staff",
    response_model=StaffResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[require_roles(UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def onboard_staff(
    staff_in: StaffCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Register hospital operational staff member."""
    staff = Staff(
        hospital_id=hospital_id,
        user_id=staff_in.user_id,
        department_id=staff_in.department_id,
        employee_id=staff_in.employee_id,
        designation=staff_in.designation,
        shift=staff_in.shift,
        joining_date=staff_in.joining_date,
        is_active=True
    )
    db.add(staff)
    await db.commit()
    await db.refresh(staff)
    return StaffResponse.model_validate(staff)
