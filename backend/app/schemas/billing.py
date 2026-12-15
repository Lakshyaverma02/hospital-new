"""
MediFlow Billing Schemas Alias
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from app.schemas.admission import (
    InvoiceItemCreate,
    InvoiceItemResponse,
    InvoiceCreate,
    InvoiceResponse,
    PaymentCreate,
    PaymentResponse
)

__all__ = [
    "InvoiceItemCreate",
    "InvoiceItemResponse",
    "InvoiceCreate",
    "InvoiceResponse",
    "PaymentCreate",
    "PaymentResponse",
]
