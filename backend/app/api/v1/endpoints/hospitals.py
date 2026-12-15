"""
MediFlow Hospital and Department Management Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.deps import get_current_active_user, require_roles, get_tenant_hospital_id
from app.models.user import User, UserRole
from app.models.hospital import Hospital
from app.models.department import Department
from app.schemas.hospital import HospitalResponse, HospitalCreate, HospitalUpdate
from app.schemas.department import DepartmentResponse, DepartmentCreate, DepartmentUpdate

router = APIRouter()


# ==============================================================================
# Hospital Endpoints
# ==============================================================================

@router.get("/hospitals", response_model=List[HospitalResponse])
async def list_hospitals(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List registered hospital facilities accessible to the caller."""
    if current_user.role == UserRole.SUPER_ADMIN:
        result = await db.execute(select(Hospital).where(Hospital.is_active == True))
        return [HospitalResponse.model_validate(h) for h in result.scalars().all()]
    
    # Standard tenant users only see their own hospital
    result = await db.execute(
        select(Hospital).where(Hospital.id == current_user.hospital_id, Hospital.is_active == True)
    )
    hospital = result.scalars().first()
    return [HospitalResponse.model_validate(hospital)] if hospital else []


@router.get("/hospitals/{hospital_id}", response_model=HospitalResponse)
async def get_hospital(
    hospital_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get single hospital facility profile."""
    result = await db.execute(select(Hospital).where(Hospital.id == hospital_id))
    hospital = result.scalars().first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found.")
    return HospitalResponse.model_validate(hospital)


# ==============================================================================
# Department Endpoints
# ==============================================================================

@router.get("/departments", response_model=List[DepartmentResponse])
async def list_departments(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List all active clinical and administrative departments in current hospital."""
    result = await db.execute(
        select(Department).where(Department.hospital_id == hospital_id, Department.is_active == True)
    )
    return [DepartmentResponse.model_validate(d) for d in result.scalars().all()]


@router.post(
    "/departments",
    response_model=DepartmentResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[require_roles(UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def create_department(
    dept_in: DepartmentCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Create a new clinical department under current hospital."""
    dept = Department(
        hospital_id=hospital_id,
        name=dept_in.name,
        code=dept_in.code,
        description=dept_in.description,
        head_of_department=dept_in.head_of_department,
        location=dept_in.location,
        is_active=True
    )
    db.add(dept)
    await db.commit()
    await db.refresh(dept)
    return DepartmentResponse.model_validate(dept)


@router.put(
    "/departments/{dept_id}",
    response_model=DepartmentResponse,
    dependencies=[require_roles(UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def update_department(
    dept_id: str,
    dept_in: DepartmentUpdate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Update department configuration."""
    result = await db.execute(
        select(Department).where(Department.id == dept_id, Department.hospital_id == hospital_id)
    )
    dept = result.scalars().first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found.")

    for field, val in dept_in.model_dump(exclude_unset=True).items():
        setattr(dept, field, val)

    await db.commit()
    await db.refresh(dept)
    return DepartmentResponse.model_validate(dept)
