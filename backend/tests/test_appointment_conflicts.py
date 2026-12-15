"""
MediFlow Automated Appointment Conflict Prevention & Waiting Time Tests
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Tests Poka-Yoke appointment scheduling:
- Preventing doctor double-booking for same date and time slot
- Waiting time lifecycle tracking (SCHEDULED -> CHECKED_IN -> IN_CONSULTATION)
"""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_appointment_double_booking_prevention(client: AsyncClient, setup_two_tenants: dict):
    """
    Verify that two patients cannot book the same doctor at the same date and time slot.
    The second booking must be rejected with HTTP 409 Conflict.
    """
    headers = setup_two_tenants["headers_a"]
    hosp_id = setup_two_tenants["hosp_a_id"]

    # 1. Setup Department
    dept_res = await client.post("/departments", json={
        "name": "General OPD",
        "code": "GOPD"
    }, headers=headers)
    dept_id = dept_res.json()["id"]

    # 2. Setup Doctor
    doc_res = await client.post("/doctors", json={
        "user_id": "usr_admin_a",
        "department_id": dept_id,
        "license_number": "DOC-TEST-881",
        "specialization": "General Medicine",
        "qualification": "MBBS, MD"
    }, headers=headers)
    doc_id = doc_res.json()["id"]

    # 3. Setup two patients
    p1 = await client.post("/patients", json={
        "first_name": "Karan",
        "last_name": "Mehra",
        "date_of_birth": "1994-01-01",
        "gender": "Male",
        "phone": "+91 88888 11111"
    }, headers=headers)
    p1_id = p1.json()["id"]

    p2 = await client.post("/patients", json={
        "first_name": "Anita",
        "last_name": "Mehra",
        "date_of_birth": "1996-02-02",
        "gender": "Female",
        "phone": "+91 88888 22222"
    }, headers=headers)
    p2_id = p2.json()["id"]

    # 4. Patient 1 successfully books 2026-11-10 at 10:00
    apt1_res = await client.post("/appointments", json={
        "patient_id": p1_id,
        "doctor_id": doc_id,
        "department_id": dept_id,
        "scheduled_date": "2026-11-10",
        "time_slot": "10:00",
        "reason_for_visit": "Fever and cough"
    }, headers=headers)
    assert apt1_res.status_code == 201

    # 5. Patient 2 attempts to book the SAME doctor on 2026-11-10 at 10:00 -> Must FAIL
    apt2_res = await client.post("/appointments", json={
        "patient_id": p2_id,
        "doctor_id": doc_id,
        "department_id": dept_id,
        "scheduled_date": "2026-11-10",
        "time_slot": "10:00",
        "reason_for_visit": "Headache"
    }, headers=headers)
    assert apt2_res.status_code == 409
    assert "already booked" in apt2_res.json()["detail"].lower()
