"""
MediFlow Billing, Invoicing, and Payment Ledger Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Handles multi-tier itemized patient invoices, payment settlement across
Cash, Card, and UPI, and programmatic PDF receipt generation via ReportLab.
"""

import io
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from app.core.database import get_db
from app.core.deps import get_tenant_hospital_id, get_current_active_user
from app.models.user import User
from app.models.billing import Invoice, InvoiceItem, PatientPayment
from app.models.patient import Patient
from app.models.hospital import Hospital
from app.schemas.billing import (
    InvoiceResponse,
    InvoiceCreate,
    PaymentResponse,
    PaymentCreate
)

router = APIRouter()


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


async def generate_invoice_number(db: AsyncSession, hospital_id: str) -> str:
    """Generate sequential invoice number e.g., INV-2026-0001."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(func.count(Invoice.id)).where(Invoice.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"INV-{now.year}-{(count + 1):04d}"


async def generate_payment_reference(db: AsyncSession, hospital_id: str) -> str:
    """Generate sequential payment reference e.g., PAY-2026-0001."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(func.count(PatientPayment.id)).where(PatientPayment.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"PAY-{now.year}-{(count + 1):04d}"


@router.get("/invoices", response_model=List[InvoiceResponse])
async def list_invoices(
    patient_id: Optional[str] = None,
    status_filter: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List hospital invoices with items and payments."""
    query = (
        select(Invoice)
        .options(
            selectinload(Invoice.items),
            selectinload(Invoice.payments)
        )
        .where(Invoice.hospital_id == hospital_id, Invoice.is_active == True)
    )
    if patient_id:
        query = query.where(Invoice.patient_id == patient_id)
    if status_filter:
        query = query.where(Invoice.status == status_filter)

    result = await db.execute(query.order_by(Invoice.issue_date.desc()))
    return [InvoiceResponse.model_validate(inv) for inv in result.scalars().all()]


@router.get("/invoices/{invoice_id}", response_model=InvoiceResponse)
async def get_invoice(
    invoice_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Retrieve detailed itemized invoice record."""
    result = await db.execute(
        select(Invoice)
        .options(
            selectinload(Invoice.items),
            selectinload(Invoice.payments)
        )
        .where(Invoice.id == invoice_id, Invoice.hospital_id == hospital_id)
    )
    inv = result.scalars().first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found.")
    return InvoiceResponse.model_validate(inv)


@router.post("/invoices", response_model=InvoiceResponse, status_code=status.HTTP_201_CREATED)
async def create_invoice(
    inv_in: InvoiceCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Generate an itemized invoice for consultations, pharmacy, tests, or bed charges."""
    subtotal = sum(item.unit_price * item.quantity for item in inv_in.items)
    discount = min(inv_in.discount_amount, subtotal)
    taxable = subtotal - discount
    tax = round(taxable * (inv_in.tax_percent / 100.0), 2)
    total = round(taxable + tax, 2)

    inv_num = await generate_invoice_number(db, hospital_id)

    invoice = Invoice(
        hospital_id=hospital_id,
        invoice_number=inv_num,
        patient_id=inv_in.patient_id,
        admission_id=inv_in.admission_id,
        issue_date=utc_now(),
        subtotal=subtotal,
        discount_amount=discount,
        tax_amount=tax,
        total_amount=total,
        paid_amount=0.0,
        balance_amount=total,
        status="ISSUED",
        notes=inv_in.notes,
        is_active=True
    )
    db.add(invoice)
    await db.flush()

    for item_in in inv_in.items:
        item = InvoiceItem(
            hospital_id=hospital_id,
            invoice_id=invoice.id,
            item_category=item_in.item_category,
            description=item_in.description,
            unit_price=item_in.unit_price,
            quantity=item_in.quantity,
            total_price=round(item_in.unit_price * item_in.quantity, 2)
        )
        db.add(item)

    await db.commit()
    return await get_invoice(invoice.id, db, hospital_id)


@router.post("/invoices/payments", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
async def record_payment(
    payment_in: PaymentCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Record payment against an outstanding invoice.
    Updates paid amount, recalculates balance, and transitions status (PAID or PARTIALLY_PAID).
    """
    result = await db.execute(
        select(Invoice).where(Invoice.id == payment_in.invoice_id, Invoice.hospital_id == hospital_id)
    )
    invoice = result.scalars().first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Target invoice not found.")

    if invoice.balance_amount <= 0:
        raise HTTPException(status_code=400, detail="Invoice is already fully settled.")

    pay_ref = await generate_payment_reference(db, hospital_id)

    payment = PatientPayment(
        hospital_id=hospital_id,
        payment_reference=pay_ref,
        invoice_id=invoice.id,
        patient_id=invoice.patient_id,
        amount=payment_in.amount,
        payment_method=payment_in.payment_method,
        payment_date=utc_now(),
        status="SUCCESS",
        transaction_id=payment_in.transaction_id,
        receipt_notes=payment_in.receipt_notes,
        is_active=True
    )
    db.add(payment)

    # Recalculate invoice ledger balances
    invoice.paid_amount = round(invoice.paid_amount + payment_in.amount, 2)
    invoice.balance_amount = max(0.0, round(invoice.total_amount - invoice.paid_amount, 2))

    if invoice.balance_amount <= 0:
        invoice.status = "PAID"
    else:
        invoice.status = "PARTIALLY_PAID"

    await db.commit()
    await db.refresh(payment)
    return PaymentResponse.model_validate(payment)


@router.get("/invoices/{invoice_id}/pdf")
async def generate_invoice_pdf(
    invoice_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Export itemized patient invoice and official receipt as a PDF document."""
    inv_res = await db.execute(
        select(Invoice)
        .options(selectinload(Invoice.items), selectinload(Invoice.payments))
        .where(Invoice.id == invoice_id, Invoice.hospital_id == hospital_id)
    )
    invoice = inv_res.scalars().first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found.")

    pat_res = await db.execute(select(Patient).where(Patient.id == invoice.patient_id))
    patient = pat_res.scalars().first()

    hosp_res = await db.execute(select(Hospital).where(Hospital.id == hospital_id))
    hospital = hosp_res.scalars().first()

    # Create in-memory PDF buffer
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()
    elements = []

    # Title / Header
    hosp_name = hospital.name if hospital else "MediFlow Healthcare Facility"
    elements.append(Paragraph(f"<b>{hosp_name}</b>", styles["Title"]))
    if hospital and hospital.address:
        elements.append(Paragraph(f"{hospital.address} | Phone: {hospital.phone}", styles["Normal"]))
    elements.append(Spacer(1, 15))

    # Invoice Details
    pat_name = f"{patient.first_name} {patient.last_name} ({patient.patient_id})" if patient else "Valued Patient"
    elements.append(Paragraph(f"<b>Official Patient Invoice & Receipt</b>", styles["Heading2"]))
    elements.append(Paragraph(f"<b>Invoice #:</b> {invoice.invoice_number} | <b>Date:</b> {invoice.issue_date.strftime('%Y-%m-%d')}", styles["Normal"]))
    elements.append(Paragraph(f"<b>Patient:</b> {pat_name} | <b>Status:</b> {invoice.status}", styles["Normal"]))
    elements.append(Spacer(1, 15))

    # Line Items Table
    data = [["Category", "Description", "Qty", "Unit Price (INR)", "Total (INR)"]]
    for item in invoice.items:
        data.append([
            item.item_category,
            item.description,
            str(item.quantity),
            f"{item.unit_price:.2f}",
            f"{item.total_price:.2f}"
        ])

    data.append(["", "", "", "<b>Subtotal:</b>", f"{invoice.subtotal:.2f}"])
    data.append(["", "", "", "<b>Discount:</b>", f"-{invoice.discount_amount:.2f}"])
    data.append(["", "", "", "<b>Tax:</b>", f"{invoice.tax_amount:.2f}"])
    data.append(["", "", "", "<b>Total:</b>", f"<b>INR {invoice.total_amount:.2f}</b>"])
    data.append(["", "", "", "<b>Paid:</b>", f"INR {invoice.paid_amount:.2f}"])
    data.append(["", "", "", "<b>Balance Due:</b>", f"<b>INR {invoice.balance_amount:.2f}</b>"])

    table = Table(data, colWidths=[100, 190, 40, 100, 100])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0F172A')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (2, 0), (-1, -1), 'RIGHT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
    ]))
    elements.append(table)
    elements.append(Spacer(1, 20))

    elements.append(Paragraph("<i>Thank you for choosing MediFlow. Computer generated invoice - no signature required.</i>", styles["Italic"]))

    doc.build(elements)
    buffer.seek(0)
    pdf_bytes = buffer.getvalue()

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"inline; filename={invoice.invoice_number}.pdf"}
    )
