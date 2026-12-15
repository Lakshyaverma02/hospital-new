"""
MediFlow Pharmacy Inventory and Dispensing Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models hospital pharmacy formulary, batch-level expiration tracking,
stock reorder levels, and dispensing logs linked directly to clinical prescriptions.
"""

from sqlalchemy import Column, String, ForeignKey, Text, Float, DateTime, Integer, Boolean
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase, utc_now


class Medicine(TenantModelBase):
    """Pharmaceutical formulary master record."""
    __tablename__ = "medicines"

    name = Column(String(150), nullable=False, index=True)
    generic_name = Column(String(150), nullable=False, index=True)
    category = Column(String(100), nullable=False)  # Antibiotics, Analgesics, Antihypertensives, etc.
    dosage_form = Column(String(50), nullable=False) # Tablet, Capsule, Syrup, Injection, Ointment
    strength = Column(String(50), nullable=False)    # e.g., "500 mg", "10 ml"
    manufacturer = Column(String(150), nullable=True)
    
    unit_price = Column(Float, default=10.0, nullable=False)
    reorder_level = Column(Integer, default=50, nullable=False)  # Minimum threshold for stock alert
    total_stock = Column(Integer, default=0, nullable=False)

    batches = relationship("MedicineBatch", back_populates="medicine", cascade="all, delete-orphan")


class MedicineBatch(TenantModelBase):
    """Specific manufacturing lot of a medicine with batch expiration."""
    __tablename__ = "medicine_batches"

    medicine_id = Column(String(36), ForeignKey("medicines.id", ondelete="CASCADE"), nullable=False, index=True)
    batch_number = Column(String(50), nullable=False, index=True)
    expiry_date = Column(String(20), nullable=False, index=True)  # YYYY-MM-DD
    purchase_price = Column(Float, default=0.0, nullable=False)
    selling_price = Column(Float, default=0.0, nullable=False)
    initial_quantity = Column(Integer, default=0, nullable=False)
    current_quantity = Column(Integer, default=0, nullable=False)

    medicine = relationship("Medicine", back_populates="batches")


class DispensingRecord(TenantModelBase):
    """Transactional dispensing log linking prescription items to specific inventory batches."""
    __tablename__ = "dispensing_records"

    prescription_id = Column(String(36), ForeignKey("prescriptions.id", ondelete="RESTRICT"), nullable=False, index=True)
    prescription_item_id = Column(String(36), ForeignKey("prescription_items.id", ondelete="RESTRICT"), nullable=False)
    medicine_batch_id = Column(String(36), ForeignKey("medicine_batches.id", ondelete="RESTRICT"), nullable=False)
    dispensed_by_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    quantity_dispensed = Column(Integer, nullable=False)
    dispensed_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    notes = Column(Text, nullable=True)

    medicine_batch = relationship("MedicineBatch")
    dispensed_by = relationship("User")
