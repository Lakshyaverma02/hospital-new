"""
MediFlow Pharmacy Formulary, Batch Expiration, and Dispensing Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module prevents medication errors (Poka-Yoke) through:
- Real-time stock reorder threshold alerts
- Batch-level expiration verification before dispensing
- Strict transactional non-negative inventory deduction
"""

from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.deps import get_tenant_hospital_id, get_current_active_user, require_roles
from app.models.user import User, UserRole
from app.models.pharmacy import Medicine, MedicineBatch, DispensingRecord
from app.models.medical_record import PrescriptionItem
from app.schemas.pharmacy import (
    MedicineResponse,
    MedicineCreate,
    MedicineUpdate,
    MedicineBatchResponse,
    MedicineBatchCreate,
    DispenseItemCreate
)

router = APIRouter()


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


@router.get("/pharmacy/medicines", response_model=List[MedicineResponse])
async def list_medicines(
    search: Optional[str] = None,
    low_stock_only: bool = Query(False, description="Filter medicines at or below reorder level"),
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List pharmacy medicines with batch breakdowns and stock health."""
    query = (
        select(Medicine)
        .options(selectinload(Medicine.batches))
        .where(Medicine.hospital_id == hospital_id, Medicine.is_active == True)
    )

    if search:
        pattern = f"%{search.strip()}%"
        query = query.where(Medicine.name.ilike(pattern) | Medicine.generic_name.ilike(pattern))

    if low_stock_only:
        query = query.where(Medicine.total_stock <= Medicine.reorder_level)

    result = await db.execute(query.order_by(Medicine.name.asc()))
    return [MedicineResponse.model_validate(m) for m in result.scalars().all()]


@router.post(
    "/pharmacy/medicines",
    response_model=MedicineResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[require_roles(UserRole.PHARMACIST, UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def create_medicine(
    med_in: MedicineCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Add a new medicine formulary record with optional initial inventory batch."""
    initial_stock = med_in.initial_batch.initial_quantity if med_in.initial_batch else 0

    medicine = Medicine(
        hospital_id=hospital_id,
        name=med_in.name,
        generic_name=med_in.generic_name,
        category=med_in.category,
        dosage_form=med_in.dosage_form,
        strength=med_in.strength,
        manufacturer=med_in.manufacturer,
        unit_price=med_in.unit_price,
        reorder_level=med_in.reorder_level,
        total_stock=initial_stock,
        is_active=True
    )
    db.add(medicine)
    await db.flush()

    if med_in.initial_batch:
        batch = MedicineBatch(
            hospital_id=hospital_id,
            medicine_id=medicine.id,
            batch_number=med_in.initial_batch.batch_number,
            expiry_date=med_in.initial_batch.expiry_date,
            purchase_price=med_in.initial_batch.purchase_price,
            selling_price=med_in.initial_batch.selling_price,
            initial_quantity=med_in.initial_batch.initial_quantity,
            current_quantity=med_in.initial_batch.initial_quantity,
            is_active=True
        )
        db.add(batch)

    await db.commit()
    
    # Reload with batches
    reloaded = await db.execute(
        select(Medicine).options(selectinload(Medicine.batches)).where(Medicine.id == medicine.id)
    )
    return MedicineResponse.model_validate(reloaded.scalars().first())


@router.post(
    "/pharmacy/batches",
    response_model=MedicineBatchResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[require_roles(UserRole.PHARMACIST, UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def add_medicine_batch(
    medicine_id: str,
    batch_in: MedicineBatchCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Register incoming stock batch and update parent medicine total stock count."""
    med_res = await db.execute(
        select(Medicine).where(Medicine.id == medicine_id, Medicine.hospital_id == hospital_id)
    )
    medicine = med_res.scalars().first()
    if not medicine:
        raise HTTPException(status_code=404, detail="Parent medicine not found.")

    batch = MedicineBatch(
        hospital_id=hospital_id,
        medicine_id=medicine_id,
        batch_number=batch_in.batch_number,
        expiry_date=batch_in.expiry_date,
        purchase_price=batch_in.purchase_price,
        selling_price=batch_in.selling_price,
        initial_quantity=batch_in.initial_quantity,
        current_quantity=batch_in.initial_quantity,
        is_active=True
    )
    db.add(batch)

    # Increment parent stock
    medicine.total_stock += batch_in.initial_quantity

    await db.commit()
    await db.refresh(batch)
    return MedicineBatchResponse.model_validate(batch)


@router.post(
    "/pharmacy/dispense",
    dependencies=[require_roles(UserRole.PHARMACIST, UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def dispense_medication(
    dispense_in: DispenseItemCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """
    Safely dispense medications:
    1. Validates that the selected batch has not expired.
    2. Validates that sufficient physical inventory is available.
    3. Atomically decrements batch and master inventory to prevent negative stock.
    4. Records clinical dispensing log.
    """
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    # Fetch batch
    batch_res = await db.execute(
        select(MedicineBatch)
        .options(selectinload(MedicineBatch.medicine))
        .where(MedicineBatch.id == dispense_in.medicine_batch_id, MedicineBatch.hospital_id == hospital_id)
    )
    batch = batch_res.scalars().first()
    if not batch:
        raise HTTPException(status_code=404, detail="Medicine batch not found.")

    # Expiry Check (Poka-Yoke)
    if batch.expiry_date < now_str:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Safety Alert: Cannot dispense expired batch '{batch.batch_number}' (Expired on {batch.expiry_date})."
        )

    # Stock Availability Check
    if batch.current_quantity < dispense_in.quantity:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Insufficient Stock: Batch has {batch.current_quantity} units available, requested {dispense_in.quantity}."
        )

    # Deduct stock
    batch.current_quantity -= dispense_in.quantity
    medicine = batch.medicine
    if medicine:
        medicine.total_stock = max(0, medicine.total_stock - dispense_in.quantity)

    # Log dispensing
    dispensing_record = DispensingRecord(
        hospital_id=hospital_id,
        prescription_id=dispense_in.prescription_id,
        prescription_item_id=dispense_in.prescription_item_id,
        medicine_batch_id=batch.id,
        dispensed_by_id=current_user.id,
        quantity_dispensed=dispense_in.quantity,
        dispensed_at=utc_now(),
        notes=dispense_in.notes
    )
    db.add(dispensing_record)

    # Update Prescription item dispensed count
    rx_item_res = await db.execute(
        select(PrescriptionItem).where(PrescriptionItem.id == dispense_in.prescription_item_id)
    )
    rx_item = rx_item_res.scalars().first()
    if rx_item:
        rx_item.quantity_dispensed += dispense_in.quantity

    await db.commit()
    return {
        "message": f"Successfully dispensed {dispense_in.quantity} units from batch {batch.batch_number}.",
        "remaining_batch_stock": batch.current_quantity,
        "remaining_total_stock": medicine.total_stock if medicine else 0
    }
