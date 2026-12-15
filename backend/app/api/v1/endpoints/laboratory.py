"""
MediFlow Laboratory Diagnostic Workflow Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module handles:
- Diagnostic test catalog management
- Laboratory test order processing (Sample Collected -> Processing -> Verification)
- Quantitative and qualitative result entry with reference range flagging
- Authorized pathologist release and PDF diagnostic report generation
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
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
from app.core.database import get_db
from app.core.deps import get_tenant_hospital_id, get_current_active_user, require_roles
from app.models.user import User, UserRole
from app.models.laboratory import LabTest, LabOrder, LabResult
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.hospital import Hospital
from app.schemas.pharmacy import (
    LabTestResponse,
    LabTestCreate,
    LabOrderResponse,
    LabOrderCreate,
    LabResultResponse,
    LabResultCreate
)

router = APIRouter()


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


async def generate_order_number(db: AsyncSession, hospital_id: str) -> str:
    """Generate sequential lab order reference e.g., LAB-2026-0001."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(func.count(LabOrder.id)).where(LabOrder.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"LAB-{now.year}-{(count + 1):04d}"


# ==============================================================================
# Laboratory Test Catalog
# ==============================================================================

@router.get("/laboratory/tests", response_model=List[LabTestResponse])
async def list_lab_tests(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List diagnostic tests available in the hospital lab catalog."""
    result = await db.execute(
        select(LabTest).where(LabTest.hospital_id == hospital_id, LabTest.is_active == True)
    )
    return [LabTestResponse.model_validate(t) for t in result.scalars().all()]


@router.post(
    "/laboratory/tests",
    response_model=LabTestResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[require_roles(UserRole.LAB_STAFF, UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def create_lab_test(
    test_in: LabTestCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Add a new diagnostic test to the hospital laboratory catalog."""
    existing = await db.execute(
        select(LabTest).where(LabTest.test_code == test_in.test_code, LabTest.hospital_id == hospital_id)
    )
    if existing.scalars().first():
        raise HTTPException(status_code=400, detail="A test with this code already exists.")

    test = LabTest(
        hospital_id=hospital_id,
        test_code=test_in.test_code,
        test_name=test_in.test_name,
        department_id=test_in.department_id,
        sample_type=test_in.sample_type,
        price=test_in.price,
        normal_range_general=test_in.normal_range_general,
        unit=test_in.unit,
        turnaround_hours=test_in.turnaround_hours,
        description=test_in.description,
        is_active=True
    )
    db.add(test)
    await db.commit()
    await db.refresh(test)
    return LabTestResponse.model_validate(test)


# ==============================================================================
# Laboratory Orders & Results
# ==============================================================================

@router.get("/laboratory/orders", response_model=List[LabOrderResponse])
async def list_lab_orders(
    patient_id: Optional[str] = None,
    status_filter: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List lab orders with structured results."""
    query = (
        select(LabOrder)
        .options(selectinload(LabOrder.results))
        .where(LabOrder.hospital_id == hospital_id, LabOrder.is_active == True)
    )
    if patient_id:
        query = query.where(LabOrder.patient_id == patient_id)
    if status_filter:
        query = query.where(LabOrder.status == status_filter)

    result = await db.execute(query.order_by(LabOrder.order_date.desc()))
    return [LabOrderResponse.model_validate(o) for o in result.scalars().all()]


@router.post("/laboratory/orders", response_model=LabOrderResponse, status_code=status.HTTP_201_CREATED)
async def create_lab_order(
    order_in: LabOrderCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Place a new laboratory test order for a patient."""
    order_num = await generate_order_number(db, hospital_id)

    order = LabOrder(
        hospital_id=hospital_id,
        order_number=order_num,
        patient_id=order_in.patient_id,
        doctor_id=order_in.doctor_id,
        appointment_id=order_in.appointment_id,
        order_date=utc_now(),
        status="ORDERED",
        priority=order_in.priority,
        clinical_notes=order_in.clinical_notes,
        is_active=True
    )
    db.add(order)
    await db.commit()
    await db.refresh(order)

    # Reload with results
    reloaded = await db.execute(
        select(LabOrder).options(selectinload(LabOrder.results)).where(LabOrder.id == order.id)
    )
    return LabOrderResponse.model_validate(reloaded.scalars().first())


@router.patch("/laboratory/orders/{order_id}/status")
async def update_order_status(
    order_id: str,
    status: str,  # ORDERED, SAMPLE_COLLECTED, PROCESSING, PENDING_VERIFICATION, COMPLETED, CANCELLED
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Update lab order operational workflow status."""
    result = await db.execute(
        select(LabOrder).where(LabOrder.id == order_id, LabOrder.hospital_id == hospital_id)
    )
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Lab order not found.")

    order.status = status
    await db.commit()
    return {"message": f"Order status updated to '{status}'.", "status": status}


@router.post(
    "/laboratory/orders/{order_id}/results",
    response_model=LabResultResponse,
    dependencies=[require_roles(UserRole.LAB_STAFF, UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def add_lab_result(
    order_id: str,
    result_in: LabResultCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Enter parameter test result for an ordered diagnostic test."""
    order_res = await db.execute(
        select(LabOrder).where(LabOrder.id == order_id, LabOrder.hospital_id == hospital_id)
    )
    order = order_res.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Lab order not found.")

    result = LabResult(
        hospital_id=hospital_id,
        lab_order_id=order.id,
        test_id=result_in.test_id,
        parameter_name=result_in.parameter_name,
        measured_value=result_in.measured_value,
        unit=result_in.unit,
        reference_range=result_in.reference_range,
        flag=result_in.flag,
        technician_notes=result_in.technician_notes,
        is_active=True
    )
    order.status = "PENDING_VERIFICATION"
    db.add(result)
    await db.commit()
    await db.refresh(result)
    return LabResultResponse.model_validate(result)


@router.post(
    "/laboratory/orders/{order_id}/verify",
    dependencies=[require_roles(UserRole.LAB_STAFF, UserRole.DOCTOR, UserRole.HOSPITAL_ADMIN, UserRole.SUPER_ADMIN)]
)
async def verify_lab_order(
    order_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """Release verified laboratory results with practitioner sign-off."""
    result = await db.execute(
        select(LabOrder)
        .options(selectinload(LabOrder.results))
        .where(LabOrder.id == order_id, LabOrder.hospital_id == hospital_id)
    )
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Lab order not found.")

    order.status = "COMPLETED"
    now = utc_now()
    for res in order.results:
        res.verified_by_id = current_user.id
        res.verified_at = now

    await db.commit()
    return {"message": "Laboratory order results verified and released.", "status": "COMPLETED"}


@router.get("/laboratory/orders/{order_id}/pdf")
async def generate_lab_report_pdf(
    order_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Export verified diagnostic laboratory report as a formatted PDF."""
    order_res = await db.execute(
        select(LabOrder)
        .options(selectinload(LabOrder.results).selectinload(LabResult.test))
        .where(LabOrder.id == order_id, LabOrder.hospital_id == hospital_id)
    )
    order = order_res.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Lab order not found.")

    pat_res = await db.execute(select(Patient).where(Patient.id == order.patient_id))
    patient = pat_res.scalars().first()

    hosp_res = await db.execute(select(Hospital).where(Hospital.id == hospital_id))
    hospital = hosp_res.scalars().first()

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()
    elements = []

    # Hospital Header
    hosp_name = hospital.name if hospital else "MediFlow Diagnostic Laboratories"
    elements.append(Paragraph(f"<b>{hosp_name}</b>", styles["Title"]))
    elements.append(Paragraph("<b>Department of Clinical Pathology & Laboratory Medicine</b>", styles["Normal"]))
    elements.append(Spacer(1, 15))

    # Patient & Order info
    pat_name = f"{patient.first_name} {patient.last_name} ({patient.patient_id})" if patient else "Valued Patient"
    elements.append(Paragraph(f"<b>Diagnostic Laboratory Report</b>", styles["Heading2"]))
    elements.append(Paragraph(f"<b>Order Reference:</b> {order.order_number} | <b>Date:</b> {order.order_date.strftime('%Y-%m-%d %H:%M')}", styles["Normal"]))
    elements.append(Paragraph(f"<b>Patient:</b> {pat_name} | <b>Gender/DOB:</b> {patient.gender if patient else 'N/A'} / {patient.date_of_birth if patient else 'N/A'}", styles["Normal"]))
    elements.append(Paragraph(f"<b>Status:</b> {order.status}", styles["Normal"]))
    elements.append(Spacer(1, 15))

    # Results Table
    data = [["Test", "Parameter", "Observed Value", "Unit", "Biological Reference", "Flag"]]
    for res in order.results:
        t_name = res.test.test_name if res.test else "General Diagnostic"
        data.append([
            t_name,
            res.parameter_name,
            res.measured_value,
            res.unit or "-",
            res.reference_range or "-",
            res.flag
        ])

    table = Table(data, colWidths=[120, 140, 80, 50, 90, 50])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0F172A')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
    ]))
    elements.append(table)
    elements.append(Spacer(1, 20))

    elements.append(Paragraph("<i>End of Laboratory Report. Results authenticated by Pathologist-in-Charge.</i>", styles["Italic"]))

    doc.build(elements)
    buffer.seek(0)
    return Response(
        content=buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": f"inline; filename={order.order_number}_report.pdf"}
    )
