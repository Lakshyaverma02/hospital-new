"""
MediFlow Pharmacy Formulary and Laboratory Schemas
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


# ==============================================================================
# Pharmacy Schemas
# ==============================================================================

class MedicineBatchCreate(BaseModel):
    batch_number: str = Field(..., min_length=2, max_length=50)
    expiry_date: str = Field(..., max_length=20)  # YYYY-MM-DD
    purchase_price: float = Field(default=0.0, ge=0.0)
    selling_price: float = Field(..., ge=0.0)
    initial_quantity: int = Field(..., gt=0)


class MedicineBatchResponse(MedicineBatchCreate):
    id: str
    medicine_id: str
    current_quantity: int

    class Config:
        from_attributes = True


class MedicineBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    generic_name: str = Field(..., min_length=2, max_length=150)
    category: str = Field(..., min_length=2, max_length=100)
    dosage_form: str = "Tablet"
    strength: str = Field(..., min_length=1, max_length=50)
    manufacturer: Optional[str] = None
    unit_price: float = Field(default=10.0, ge=0.0)
    reorder_level: int = Field(default=50, ge=0)


class MedicineCreate(MedicineBase):
    initial_batch: Optional[MedicineBatchCreate] = None


class MedicineUpdate(BaseModel):
    name: Optional[str] = None
    generic_name: Optional[str] = None
    category: Optional[str] = None
    dosage_form: Optional[str] = None
    strength: Optional[str] = None
    manufacturer: Optional[str] = None
    unit_price: Optional[float] = None
    reorder_level: Optional[int] = None


class MedicineResponse(MedicineBase):
    id: str
    hospital_id: str
    total_stock: int
    is_active: bool
    batches: List[MedicineBatchResponse] = []

    class Config:
        from_attributes = True


class DispenseItemCreate(BaseModel):
    prescription_id: str
    prescription_item_id: str
    medicine_batch_id: str
    quantity: int = Field(..., gt=0)
    notes: Optional[str] = None


# ==============================================================================
# Laboratory Schemas
# ==============================================================================

class LabTestBase(BaseModel):
    test_code: str = Field(..., min_length=2, max_length=50)
    test_name: str = Field(..., min_length=2, max_length=150)
    department_id: Optional[str] = None
    sample_type: str = "Blood"
    price: float = Field(default=300.0, ge=0.0)
    normal_range_general: Optional[str] = None
    unit: Optional[str] = None
    turnaround_hours: int = Field(default=24, ge=1)
    description: Optional[str] = None


class LabTestCreate(LabTestBase):
    pass


class LabTestResponse(LabTestBase):
    id: str
    hospital_id: str
    is_active: bool

    class Config:
        from_attributes = True


class LabResultCreate(BaseModel):
    test_id: str
    parameter_name: str = Field(..., min_length=1)
    measured_value: str = Field(..., min_length=1)
    unit: Optional[str] = None
    reference_range: Optional[str] = None
    flag: str = "NORMAL"  # NORMAL, HIGH, LOW, CRITICAL
    technician_notes: Optional[str] = None


class LabResultResponse(LabResultCreate):
    id: str
    lab_order_id: str
    verified_by_id: Optional[str] = None
    verified_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class LabOrderCreate(BaseModel):
    patient_id: str
    doctor_id: str
    appointment_id: Optional[str] = None
    test_ids: List[str] = Field(..., min_length=1)
    priority: str = "ROUTINE"
    clinical_notes: Optional[str] = None


class LabOrderResponse(BaseModel):
    id: str
    order_number: str
    patient_id: str
    doctor_id: str
    appointment_id: Optional[str] = None
    hospital_id: str
    order_date: datetime
    status: str
    priority: str
    clinical_notes: Optional[str] = None
    results: List[LabResultResponse] = []

    class Config:
        from_attributes = True
