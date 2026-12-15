"""
MediFlow Billing, Invoicing, and Payment Ledger Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module models healthcare financial management: itemized invoicing,
multi-tier hospital services (consultations, diagnostics, inpatient beds, pharmacy),
and payment receipts supporting Cash, Card, UPI, and online payment gateways.
"""

from sqlalchemy import Column, String, ForeignKey, Text, Float, DateTime, Integer
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase, utc_now


class Invoice(TenantModelBase):
    """Itemized patient bill for healthcare services rendered."""
    __tablename__ = "invoices"

    invoice_number = Column(String(50), nullable=False, unique=True, index=True)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    admission_id = Column(String(36), ForeignKey("admissions.id", ondelete="SET NULL"), nullable=True)

    issue_date = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    due_date = Column(DateTime(timezone=True), nullable=True)

    subtotal = Column(Float, default=0.0, nullable=False)
    discount_amount = Column(Float, default=0.0, nullable=False)
    tax_amount = Column(Float, default=0.0, nullable=False)
    total_amount = Column(Float, default=0.0, nullable=False)
    paid_amount = Column(Float, default=0.0, nullable=False)
    balance_amount = Column(Float, default=0.0, nullable=False)

    status = Column(String(30), default="ISSUED", nullable=False, index=True)  # DRAFT, ISSUED, PAID, PARTIALLY_PAID, CANCELLED, REFUNDED
    notes = Column(Text, nullable=True)

    patient = relationship("Patient", back_populates="invoices")
    items = relationship("InvoiceItem", back_populates="invoice", cascade="all, delete-orphan")
    payments = relationship("PatientPayment", back_populates="invoice", cascade="all, delete-orphan")


class InvoiceItem(TenantModelBase):
    """Specific billable line item within an invoice."""
    __tablename__ = "invoice_items"

    invoice_id = Column(String(36), ForeignKey("invoices.id", ondelete="CASCADE"), nullable=False, index=True)
    item_category = Column(String(50), nullable=False)  # CONSULTATION, LABORATORY, PHARMACY, ADMISSION_BED, OTHER
    description = Column(String(255), nullable=False)
    unit_price = Column(Float, default=0.0, nullable=False)
    quantity = Column(Integer, default=1, nullable=False)
    total_price = Column(Float, default=0.0, nullable=False)

    invoice = relationship("Invoice", back_populates="items")


class PatientPayment(TenantModelBase):
    """Financial transaction ledger recording payment toward a patient invoice."""
    __tablename__ = "patient_payments"

    payment_reference = Column(String(50), nullable=False, unique=True, index=True)
    invoice_id = Column(String(36), ForeignKey("invoices.id", ondelete="CASCADE"), nullable=False, index=True)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False)

    amount = Column(Float, nullable=False)
    payment_method = Column(String(50), default="CASH", nullable=False)  # CASH, CARD, UPI, NET_BANKING, ONLINE_GATEWAY
    payment_date = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    status = Column(String(30), default="SUCCESS", nullable=False)  # SUCCESS, FAILED, REFUNDED
    transaction_id = Column(String(100), nullable=True)
    receipt_notes = Column(Text, nullable=True)

    invoice = relationship("Invoice", back_populates="payments")
