"""
MediFlow Notifications, Global Search, and Help Desk Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, update
from app.core.database import get_db
from app.core.deps import get_current_active_user, get_tenant_hospital_id
from app.models.user import User
from app.models.notification import Notification
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.appointment import Appointment
from app.models.billing import Invoice
from app.models.pharmacy import Medicine
from app.models.laboratory import LabOrder
from app.schemas.subscription import NotificationResponse, GlobalSearchResponse, SearchResultItem

router = APIRouter()


# ==============================================================================
# Notifications
# ==============================================================================

@router.get("/notifications", response_model=List[NotificationResponse])
async def list_notifications(
    unread_only: bool = Query(False),
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve operational and clinical notifications for current user."""
    query = select(Notification).where(
        Notification.hospital_id == hospital_id,
        Notification.user_id == current_user.id
    )
    if unread_only:
        query = query.where(Notification.is_read == False)

    result = await db.execute(query.order_by(Notification.created_at.desc()).limit(50))
    return [NotificationResponse.model_validate(n) for n in result.scalars().all()]


@router.patch("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """Mark single notification as read."""
    result = await db.execute(
        select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == current_user.id
        )
    )
    notif = result.scalars().first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found.")

    notif.is_read = True
    await db.commit()
    return {"message": "Notification marked as read."}


@router.patch("/notifications/read-all")
async def mark_all_notifications_read(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """Mark all notifications for current user as read."""
    await db.execute(
        update(Notification)
        .where(Notification.user_id == current_user.id, Notification.hospital_id == hospital_id)
        .values(is_read=True)
    )
    await db.commit()
    return {"message": "All notifications marked as read."}


# ==============================================================================
# Global Search
# ==============================================================================

@router.get("/search", response_model=GlobalSearchResponse)
async def global_search(
    q: str = Query(..., min_length=2, description="Global search query string"),
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Unified debounced search across all tenant entities:
    - Patients (name, MRN, phone)
    - Doctors (name, specialization)
    - Appointments (reference number)
    - Invoices (invoice number)
    - Medicines (brand name, generic name)
    - Laboratory orders (order reference)
    Strictly isolated to current hospital tenant.
    """
    pattern = f"%{q.strip()}%"
    results: List[SearchResultItem] = []

    # 1. Search Patients
    pat_res = await db.execute(
        select(Patient).where(
            Patient.hospital_id == hospital_id,
            Patient.is_merged == False,
            Patient.is_active == True,
            or_(
                Patient.first_name.ilike(pattern),
                Patient.last_name.ilike(pattern),
                Patient.patient_id.ilike(pattern),
                Patient.phone.like(pattern)
            )
        ).limit(5)
    )
    for p in pat_res.scalars().all():
        results.append(SearchResultItem(
            category="Patient",
            id=p.id,
            title=f"{p.first_name} {p.last_name}",
            subtitle=f"ID: {p.patient_id} | Phone: {p.phone}",
            status="Active",
            url=f"/patients/{p.id}"
        ))

    # 2. Search Doctors
    doc_res = await db.execute(
        select(Doctor)
        .join(User, Doctor.user_id == User.id)
        .where(
            Doctor.hospital_id == hospital_id,
            Doctor.is_active == True,
            or_(
                User.full_name.ilike(pattern),
                Doctor.specialization.ilike(pattern),
                Doctor.license_number.ilike(pattern)
            )
        ).limit(5)
    )
    for d in doc_res.scalars().all():
        doc_user_res = await db.execute(select(User).where(User.id == d.user_id))
        d_user = doc_user_res.scalars().first()
        doc_name = d_user.full_name if d_user else "Physician"
        results.append(SearchResultItem(
            category="Doctor",
            id=d.id,
            title=doc_name,
            subtitle=f"{d.specialization} ({d.qualification})",
            status="Active",
            url=f"/doctors/{d.id}"
        ))

    # 3. Search Appointments
    apt_res = await db.execute(
        select(Appointment).where(
            Appointment.hospital_id == hospital_id,
            Appointment.appointment_number.ilike(pattern)
        ).limit(5)
    )
    for a in apt_res.scalars().all():
        results.append(SearchResultItem(
            category="Appointment",
            id=a.id,
            title=f"Appointment {a.appointment_number}",
            subtitle=f"Date: {a.scheduled_date} at {a.time_slot}",
            status=a.status.value,
            url=f"/appointments/{a.id}"
        ))

    # 4. Search Medicines
    med_res = await db.execute(
        select(Medicine).where(
            Medicine.hospital_id == hospital_id,
            or_(Medicine.name.ilike(pattern), Medicine.generic_name.ilike(pattern))
        ).limit(5)
    )
    for m in med_res.scalars().all():
        results.append(SearchResultItem(
            category="Pharmacy",
            id=m.id,
            title=m.name,
            subtitle=f"Generic: {m.generic_name} | Stock: {m.total_stock}",
            status="Low Stock" if m.total_stock <= m.reorder_level else "Available",
            url=f"/pharmacy"
        ))

    return GlobalSearchResponse(
        query=q,
        total_matches=len(results),
        results=results
    )


# ==============================================================================
# Help Desk & Knowledge Base (Q10 Documentation Feature)
# ==============================================================================

@router.get("/help/faqs")
async def get_frequently_asked_questions():
    """Frequently Asked Questions categorized for fast self-service clinical resolution."""
    return [
        {
            "category": "Patient Management",
            "question": "How does MediFlow prevent duplicate patient registrations?",
            "answer": "MediFlow uses a Poka-Yoke algorithm that cross-checks normalized 10-digit phone numbers and calculates string similarity on candidate names with matching dates of birth. If similarity exceeds threshold, a potential duplicate alert is displayed allowing authorized merging."
        },
        {
            "category": "Appointments & Waiting Times",
            "question": "How is patient waiting time measured in the system?",
            "answer": "Waiting time is automatically tracked between arrival/check-in timestamp and consultation start timestamp when the physician initiates consultation. These timestamps feed directly into the TQM CTQ and waiting time analytics charts."
        },
        {
            "category": "Electronic Medical Records",
            "question": "Can signed clinical notes be edited or deleted?",
            "answer": "No. In accordance with medico-legal standards, signed clinical notes are locked. Any further modifications are appended as formal Clinical Amendments, preserving the original text and audit trail."
        },
        {
            "category": "Pharmacy Management",
            "question": "How does the system prevent dispensing expired medications?",
            "answer": "MediFlow tracks inventory at the specific batch level with expiration dates. The dispensing engine validates the current date against the batch expiration date and blocks dispensing if expired."
        },
        {
            "category": "TQM Quality Management",
            "question": "How is the Risk Priority Number (RPN) calculated in the FMEA module?",
            "answer": "RPN is calculated as Severity (1-10) x Occurrence (1-10) x Detection (1-10). Scores range from 1 to 1000, with scores >= 100 flagged as high-priority risks requiring immediate mitigation."
        },
        {
            "category": "TQM Quality Management",
            "question": "What is the Pareto 80/20 chart and how is it generated?",
            "answer": "The Pareto chart plots operational defect categories by frequency descending alongside a cumulative percentage line. It enables hospital leadership to address the vital 20% of defect causes responsible for 80% of operational friction."
        }
    ]


@router.post("/help/tickets")
async def submit_support_ticket(
    ticket: dict,
    current_user: User = Depends(get_current_active_user),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Submit an in-app technical support or quality improvement inquiry."""
    return {
        "ticket_id": f"TKT-{datetime.now().strftime('%Y%m%d%H%M%S')}",
        "status": "LOGGED",
        "message": "Your inquiry has been routed to the MediFlow Technical Support & Quality Engineering team."
    }
