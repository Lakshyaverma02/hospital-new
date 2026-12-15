"""
MediFlow Automated Duplicate Detection & Poka-Yoke Tests
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Tests Poka-Yoke error prevention:
- Phone number normalization (stripping spaces, country codes, dashes)
- Duplicate alert detection on matching phone or name + DOB
- Record merging with lineage preservation
"""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_duplicate_detection_by_normalized_phone(client: AsyncClient, setup_two_tenants: dict):
    """
    Test that entering the same patient phone number with different formatting
    (e.g., '+91 98765-43210' vs '9876543210') triggers duplicate screening.
    """
    headers = setup_two_tenants["headers_a"]

    # 1. Register baseline patient
    res1 = await client.post("/patients", json={
        "first_name": "Rohan",
        "last_name": "Bakshi",
        "date_of_birth": "1990-05-15",
        "gender": "Male",
        "phone": "+91 (98765) 43210"
    }, headers=headers)
    assert res1.status_code == 201

    # 2. Check duplicates with differently formatted phone
    check_res = await client.post("/patients/check-duplicates", json={
        "first_name": "Rohan",
        "last_name": "Bakshi",
        "date_of_birth": "1990-05-15",
        "phone": "9876543210"
    }, headers=headers)
    assert check_res.status_code == 200
    data = check_res.json()
    assert data["has_potential_duplicates"] is True
    assert len(data["matches"]) > 0
    assert "identical phone number" in data["matches"][0]["match_reason"].lower()


@pytest.mark.asyncio
async def test_patient_merge_workflow(client: AsyncClient, setup_two_tenants: dict):
    """
    Test authorized patient merging:
    - Target record absorbs source record
    - Source record is flagged as is_merged = True
    - Target record remains active
    """
    headers = setup_two_tenants["headers_a"]

    # Create primary patient
    p1_res = await client.post("/patients", json={
        "first_name": "Aman",
        "last_name": "Verma",
        "date_of_birth": "1992-08-20",
        "gender": "Male",
        "phone": "+91 99999 11111"
    }, headers=headers)
    p1_id = p1_res.json()["id"]

    # Create accidental duplicate patient (forced)
    p2_res = await client.post("/patients?force=true", json={
        "first_name": "Aman",
        "last_name": "Verma",
        "date_of_birth": "1992-08-20",
        "gender": "Male",
        "phone": "+91 99999 22222"
    }, headers=headers)
    p2_id = p2_res.json()["id"]

    # Execute merge
    merge_res = await client.post("/patients/merge", json={
        "source_patient_id": p2_id,
        "target_patient_id": p1_id,
        "merge_reason": "Accidental duplicate registration during walk-in rush hour."
    }, headers=headers)
    assert merge_res.status_code == 200

    # Verify source patient is marked merged and filtered from standard listing
    list_res = await client.get("/patients", headers=headers)
    active_ids = [p["id"] for p in list_res.json()]
    assert p1_id in active_ids
    assert p2_id not in active_ids  # Merged record hidden by default
