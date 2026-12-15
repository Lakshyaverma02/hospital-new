"""
MediFlow Staff Schemas Alias
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from app.schemas.doctor import (
    StaffBase,
    StaffCreate,
    StaffUpdate,
    StaffResponse
)

__all__ = [
    "StaffBase",
    "StaffCreate",
    "StaffUpdate",
    "StaffResponse",
]
