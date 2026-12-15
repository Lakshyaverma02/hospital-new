"""
MediFlow Appointment Schemas and Waiting-Time Analytics
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from app.models.appointment import AppointmentStatus
from app.schemas.patient import PatientResponse
from app.schemas.doctor import DoctorResponse
from app.schemas.department import DepartmentResponse


class AppointmentBase(BaseModel):
    patient_id: str
    doctor_id: str
    department_id: str
    scheduled_date: str = Field(..., max_length=20)  # YYYY-MM-DD
    time_slot: str = Field(..., max_length=20)       # e.g., "10:30"
    reason_for_visit: Optional[str] = None
    notes: Optional[str] = None


class AppointmentCreate(AppointmentBase):
    pass


class AppointmentUpdate(BaseModel):
    doctor_id: Optional[str] = None
    department_id: Optional[str] = None
    scheduled_date: Optional[str] = None
    time_slot: Optional[str] = None
    reason_for_visit: Optional[str] = None
    notes: Optional[str] = None


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus
    cancellation_reason: Optional[str] = None


class AppointmentResponse(AppointmentBase):
    id: str
    appointment_number: str
    hospital_id: str
    status: AppointmentStatus
    cancellation_reason: Optional[str] = None
    
    scheduled_datetime: Optional[datetime] = None
    arrival_datetime: Optional[datetime] = None
    check_in_datetime: Optional[datetime] = None
    consultation_start_datetime: Optional[datetime] = None
    consultation_end_datetime: Optional[datetime] = None
    
    waiting_time_minutes: Optional[float] = 0.0
    consultation_duration_minutes: Optional[float] = 0.0
    is_active: bool

    patient: Optional[PatientResponse] = None
    doctor: Optional[DoctorResponse] = None
    department: Optional[DepartmentResponse] = None

    class Config:
        from_attributes = True


class WaitingTimeDoctorMetric(BaseModel):
    doctor_id: str
    doctor_name: str
    specialization: str
    consultation_count: int
    avg_waiting_time_minutes: float


class WaitingTimeDepartmentMetric(BaseModel):
    department_id: str
    department_name: str
    consultation_count: int
    avg_waiting_time_minutes: float


class WaitingTimeSummary(BaseModel):
    overall_avg_waiting_minutes: float
    total_completed_consultations: int
    median_waiting_minutes: float
    longest_waiting_minutes: float
    target_waiting_threshold_minutes: float = 20.0
    by_doctor: List[WaitingTimeDoctorMetric]
    by_department: List[WaitingTimeDepartmentMetric]
