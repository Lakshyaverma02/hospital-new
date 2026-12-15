"""
MediFlow Inpatient Admission and Billing Schemas
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


# ==============================================================================
# Inpatient / Bed Schemas
# ==============================================================================

class WardBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    ward_type: str = "GENERAL"  # GENERAL, SEMI_PRIVATE, PRIVATE, ICU, EMERGENCY
    department_id: Optional[str] = None
    floor: Optional[str] = None
    daily_rate: float = Field(default=1500.0, ge=0.0)
    capacity: int = Field(default=10, ge=1)


class WardCreate(WardBase):
    pass


class WardResponse(WardBase):
    id: str
    hospital_id: str
    is_active: bool

    class Config:
        from_attributes = True


class BedBase(BaseModel):
    ward_id: str
    bed_number: str = Field(..., max_length=50)
    status: str = "AVAILABLE"  # AVAILABLE, OCCUPIED, RESERVED, MAINTENANCE
    daily_rate_override: Optional[float] = None


class BedCreate(BedBase):
    pass


class BedResponse(BedBase):
    id: str
    hospital_id: str
    is_active: bool

    class Config:
        from_attributes = True


class AdmissionCreate(BaseModel):
    patient_id: str
    doctor_id: str
    ward_id: str
    bed_id: str
    admission_diagnosis: str = Field(..., min_length=3)


class AdmissionDischarge(BaseModel):
    discharge_summary: str = Field(..., min_length=5)
    discharge_condition: str = "Recovered"


class AdmissionResponse(BaseModel):
    id: str
    admission_number: str
    patient_id: str
    doctor_id: str
    ward_id: str
    bed_id: str
    hospital_id: str
    admission_date: datetime
    discharge_date: Optional[datetime] = None
    status: str
    admission_diagnosis: str
    discharge_summary: Optional[str] = None
    discharge_condition: Optional[str] = None

    class Config:
        from_attributes = True


# ==============================================================================
# Billing & Payment Schemas
# ==============================================================================

class InvoiceItemCreate(BaseModel):
    item_category: str  # CONSULTATION, LABORATORY, PHARMACY, ADMISSION_BED, OTHER
    description: str = Field(..., min_length=2)
    unit_price: float = Field(..., ge=0.0)
    quantity: int = Field(default=1, ge=1)


class InvoiceItemResponse(InvoiceItemCreate):
    id: str
    total_price: float

    class Config:
        from_attributes = True


class InvoiceCreate(BaseModel):
    patient_id: str
    admission_id: Optional[str] = None
    items: List[InvoiceItemCreate]
    discount_amount: float = Field(default=0.0, ge=0.0)
    tax_percent: float = Field(default=0.0, ge=0.0)  # e.g., 5.0 for 5% GST
    notes: Optional[str] = None


class PaymentCreate(BaseModel):
    invoice_id: str
    amount: float = Field(..., gt=0.0)
    payment_method: str = "CASH"  # CASH, CARD, UPI, NET_BANKING, ONLINE_GATEWAY
    transaction_id: Optional[str] = None
    receipt_notes: Optional[str] = None


class PaymentResponse(BaseModel):
    id: str
    payment_reference: str
    invoice_id: str
    patient_id: str
    amount: float
    payment_method: str
    payment_date: datetime
    status: str
    transaction_id: Optional[str] = None
    receipt_notes: Optional[str] = None

    class Config:
        from_attributes = True


class InvoiceResponse(BaseModel):
    id: str
    invoice_number: str
    patient_id: str
    admission_id: Optional[str] = None
    hospital_id: str
    issue_date: datetime
    due_date: Optional[datetime] = None
    subtotal: float
    discount_amount: float
    tax_amount: float
    total_amount: float
    paid_amount: float
    balance_amount: float
    status: str
    notes: Optional[str] = None
    items: List[InvoiceItemResponse] = []
    payments: List[PaymentResponse] = []

    class Config:
        from_attributes = True
