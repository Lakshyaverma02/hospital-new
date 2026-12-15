"""
MediFlow Appointment Management and Waiting Time Tracking Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module manages the consultation lifecycle and waiting-time metrics:
- Slot conflict prevention (guarantees zero double bookings for doctors)
- Transition states: SCHEDULED -> CHECKED_IN -> IN_CONSULTATION -> COMPLETED
- Real-time timestamp tracking (arrival, check-in, start, completion)
- Automated calculation of actual waiting times feeding TQM CTQ dashboards
"""

from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.core.deps import get_current_active_user, get_tenant_hospital_id
from app.models.user import User, UserRole
from app.models.appointment import Appointment, AppointmentStatus
from app.models.doctor import Doctor
from app.models.department import Department
from app.models.patient import Patient
from app.schemas.appointment import (
    AppointmentResponse,
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentStatusUpdate,
    WaitingTimeSummary,
    WaitingTimeDoctorMetric,
    WaitingTimeDepartmentMetric
)

router = APIRouter()


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


async def generate_appointment_number(db: AsyncSession, hospital_id: str) -> str:
    """Generate sequential, human-readable appointment reference e.g., APT-2026-0001."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(func.count(Appointment.id)).where(Appointment.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"APT-{now.year}-{(count + 1):04d}"


@router.get("/appointments", response_model=List[AppointmentResponse])
async def list_appointments(
    date: Optional[str] = Query(None, description="Filter by date (YYYY-MM-DD)"),
    doctor_id: Optional[str] = None,
    department_id: Optional[str] = None,
    patient_id: Optional[str] = None,
    status_filter: Optional[AppointmentStatus] = None,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id),
    current_user: User = Depends(get_current_active_user)
):
    """List appointments with role-scoped filters."""
    query = (
        select(Appointment)
        .options(
            selectinload(Appointment.patient),
            selectinload(Appointment.doctor).selectinload(Doctor.user),
            selectinload(Appointment.department)
        )
        .where(Appointment.hospital_id == hospital_id, Appointment.is_active == True)
    )

    # Patient users only see their own appointments
    if current_user.role == UserRole.PATIENT:
        # Find patient record linked to current user
        pat_res = await db.execute(select(Patient).where(Patient.user_id == current_user.id))
        pat = pat_res.scalars().first()
        if pat:
            query = query.where(Appointment.patient_id == pat.id)
        else:
            return []

    # Doctor users see their own consultation schedule unless admin
    if current_user.role == UserRole.DOCTOR and not doctor_id:
        doc_res = await db.execute(select(Doctor).where(Doctor.user_id == current_user.id))
        doc = doc_res.scalars().first()
        if doc:
            query = query.where(Appointment.doctor_id == doc.id)

    if date:
        query = query.where(Appointment.scheduled_date == date)
    if doctor_id:
        query = query.where(Appointment.doctor_id == doctor_id)
    if department_id:
        query = query.where(Appointment.department_id == department_id)
    if patient_id:
        query = query.where(Appointment.patient_id == patient_id)
    if status_filter:
        query = query.where(Appointment.status == status_filter)

    query = query.order_by(Appointment.scheduled_date.asc(), Appointment.time_slot.asc())
    result = await db.execute(query)
    return [AppointmentResponse.model_validate(apt) for apt in result.scalars().all()]


@router.get("/appointments/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(
    appointment_id: str,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Retrieve detailed consultation appointment record."""
    result = await db.execute(
        select(Appointment)
        .options(
            selectinload(Appointment.patient),
            selectinload(Appointment.doctor).selectinload(Doctor.user),
            selectinload(Appointment.department)
        )
        .where(Appointment.id == appointment_id, Appointment.hospital_id == hospital_id)
    )
    apt = result.scalars().first()
    if not apt:
        raise HTTPException(status_code=404, detail="Appointment not found.")
    return AppointmentResponse.model_validate(apt)


@router.post("/appointments", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
async def create_appointment(
    apt_in: AppointmentCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Schedule an appointment with strict conflict prevention (Poka-Yoke).
    Ensures that a doctor cannot be double-booked for the same date and time slot.
    """
    # Verify patient belongs to hospital
    patient_res = await db.execute(
        select(Patient).where(Patient.id == apt_in.patient_id, Patient.hospital_id == hospital_id)
    )
    if not patient_res.scalars().first():
        raise HTTPException(status_code=404, detail="Patient record not found.")

    # Concurrency Check: Verify Doctor Availability at Slot
    conflict = await db.execute(
        select(Appointment).where(
            Appointment.hospital_id == hospital_id,
            Appointment.doctor_id == apt_in.doctor_id,
            Appointment.scheduled_date == apt_in.scheduled_date,
            Appointment.time_slot == apt_in.time_slot,
            Appointment.status.notin_([AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW]),
            Appointment.is_active == True
        )
    )
    if conflict.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Scheduling Conflict: Doctor is already booked for {apt_in.scheduled_date} at slot {apt_in.time_slot}."
        )

    apt_number = await generate_appointment_number(db, hospital_id)

    # Combine scheduled date and time slot into scheduled_datetime
    try:
        dt_str = f"{apt_in.scheduled_date} {apt_in.time_slot}"
        scheduled_dt = datetime.strptime(dt_str, "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc)
    except Exception:
        scheduled_dt = utc_now()

    appointment = Appointment(
        hospital_id=hospital_id,
        appointment_number=apt_number,
        patient_id=apt_in.patient_id,
        doctor_id=apt_in.doctor_id,
        department_id=apt_in.department_id,
        scheduled_date=apt_in.scheduled_date,
        time_slot=apt_in.time_slot,
        reason_for_visit=apt_in.reason_for_visit,
        notes=apt_in.notes,
        status=AppointmentStatus.SCHEDULED,
        scheduled_datetime=scheduled_dt,
        waiting_time_minutes=0.0,
        consultation_duration_minutes=0.0,
        is_active=True
    )
    db.add(appointment)
    await db.commit()
    await db.refresh(appointment)

    # Reload with relationships
    return await get_appointment(appointment.id, db, hospital_id)


@router.patch("/appointments/{appointment_id}/status", response_model=AppointmentResponse)
async def update_appointment_status(
    appointment_id: str,
    status_update: AppointmentStatusUpdate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Transition appointment state and record precision timestamps for waiting time analytics:
    - CHECKED_IN: records arrival and check-in timestamp
    - IN_CONSULTATION: records start time and calculates waiting time in minutes
    - COMPLETED: records end time and calculates consultation duration
    """
    result = await db.execute(
        select(Appointment).where(
            Appointment.id == appointment_id,
            Appointment.hospital_id == hospital_id
        )
    )
    apt = result.scalars().first()
    if not apt:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    new_status = status_update.status
    now = utc_now()

    if new_status == AppointmentStatus.CHECKED_IN:
        if not apt.arrival_datetime:
            apt.arrival_datetime = now
        apt.check_in_datetime = now

    elif new_status == AppointmentStatus.IN_CONSULTATION:
        apt.consultation_start_datetime = now
        # Calculate actual waiting time (minutes)
        origin_time = apt.arrival_datetime or apt.check_in_datetime or apt.scheduled_datetime
        if origin_time:
            diff_seconds = (now - origin_time).total_seconds()
            apt.waiting_time_minutes = max(0.0, round(diff_seconds / 60.0, 1))

    elif new_status == AppointmentStatus.COMPLETED:
        apt.consultation_end_datetime = now
        if apt.consultation_start_datetime:
            duration_sec = (now - apt.consultation_start_datetime).total_seconds()
            apt.consultation_duration_minutes = max(0.0, round(duration_sec / 60.0, 1))

    elif new_status == AppointmentStatus.CANCELLED:
        apt.cancellation_reason = status_update.cancellation_reason

    apt.status = new_status
    await db.commit()
    return await get_appointment(appointment_id, db, hospital_id)


@router.get("/appointments/metrics/waiting-times", response_model=WaitingTimeSummary)
async def get_waiting_time_metrics(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    TQM Operational Metrics Engine:
    Aggregates real-time patient waiting times by Doctor, Department, and overall hospital facility.
    Directly feeds Critical to Quality (CTQ) characteristic evaluation.
    """
    # Fetch all completed consultations with non-null waiting time
    result = await db.execute(
        select(Appointment)
        .options(
            selectinload(Appointment.doctor).selectinload(Doctor.user),
            selectinload(Appointment.department)
        )
        .where(
            Appointment.hospital_id == hospital_id,
            Appointment.status == AppointmentStatus.COMPLETED,
            Appointment.waiting_time_minutes > 0
        )
    )
    apts = result.scalars().all()

    if not apts:
        return WaitingTimeSummary(
            overall_avg_waiting_minutes=0.0,
            total_completed_consultations=0,
            median_waiting_minutes=0.0,
            longest_waiting_minutes=0.0,
            target_waiting_threshold_minutes=20.0,
            by_doctor=[],
            by_department=[]
        )

    waiting_times = [apt.waiting_time_minutes for apt in apts]
    total_count = len(waiting_times)
    overall_avg = round(sum(waiting_times) / total_count, 1)
    longest = max(waiting_times)
    sorted_times = sorted(waiting_times)
    median = sorted_times[total_count // 2]

    # Doctor breakdown
    doc_map = {}
    dept_map = {}

    for apt in apts:
        # Doctor aggregation
        doc = apt.doctor
        doc_id = doc.id
        doc_name = doc.user.full_name if doc and doc.user else "Dr. Physician"
        doc_spec = doc.specialization if doc else "General"
        if doc_id not in doc_map:
            doc_map[doc_id] = {
                "name": doc_name,
                "spec": doc_spec,
                "times": []
            }
        doc_map[doc_id]["times"].append(apt.waiting_time_minutes)

        # Department aggregation
        dept = apt.department
        dept_id = dept.id if dept else "general"
        dept_name = dept.name if dept else "General"
        if dept_id not in dept_map:
            dept_map[dept_id] = {
                "name": dept_name,
                "times": []
            }
        dept_map[dept_id]["times"].append(apt.waiting_time_minutes)

    by_doctor = [
        WaitingTimeDoctorMetric(
            doctor_id=d_id,
            doctor_name=data["name"],
            specialization=data["spec"],
            consultation_count=len(data["times"]),
            avg_waiting_time_minutes=round(sum(data["times"]) / len(data["times"]), 1)
        )
        for d_id, data in doc_map.items()
    ]

    by_department = [
        WaitingTimeDepartmentMetric(
            department_id=dp_id,
            department_name=data["name"],
            consultation_count=len(data["times"]),
            avg_waiting_time_minutes=round(sum(data["times"]) / len(data["times"]), 1)
        )
        for dp_id, data in dept_map.items()
    ]

    return WaitingTimeSummary(
        overall_avg_waiting_minutes=overall_avg,
        total_completed_consultations=total_count,
        median_waiting_minutes=median,
        longest_waiting_minutes=longest,
        target_waiting_threshold_minutes=20.0,
        by_doctor=by_doctor,
        by_department=by_department
    )
