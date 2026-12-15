"""
MediFlow Laboratory Schemas Alias
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from app.schemas.pharmacy import (
    LabTestBase,
    LabTestCreate,
    LabTestResponse,
    LabOrderCreate,
    LabOrderResponse,
    LabResultCreate,
    LabResultResponse
)

__all__ = [
    "LabTestBase",
    "LabTestCreate",
    "LabTestResponse",
    "LabOrderCreate",
    "LabOrderResponse",
    "LabResultCreate",
    "LabResultResponse",
]
