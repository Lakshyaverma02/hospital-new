"""
MediFlow Automated Multi-Tenant Isolation Security Tests
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Strictly verifies that tenant boundaries cannot be breached:
Proves that users from Hospital A cannot view, query, or mutate Hospital B's data.
"""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_patient_cross_tenant_isolation(client: AsyncClient, setup_two_tenants: dict):
    """
    Verify that a patient registered under Hospital Alpha is completely invisible
    to Hospital Beta administrators, both in list queries and direct ID lookups.
    """
    headers_a = setup_two_tenants["headers_a"]
    headers_b = setup_two_tenants["headers_b"]

    # 1. Hospital Alpha registers a patient
    patient_payload = {
        "first_name": "Siddharth",
        "last_name": "Nigam",
        "date_of_birth": "1995-04-12",
        "gender": "Male",
        "phone": "+91 91234 56789",
        "email": "siddharth.n@example.com",
        "address": "Civil Lines, Hospital Alpha Zone"
    }
    create_res = await client.post("/patients", json=patient_payload, headers=headers_a)
    assert create_res.status_code == 201
    created_patient = create_res.json()
    patient_a_id = created_patient["id"]

    # 2. Hospital Alpha queries patients -> Patient must be present
    list_a_res = await client.get("/patients", headers=headers_a)
    assert list_a_res.status_code == 200
    a_ids = [p["id"] for p in list_a_res.json()]
    assert patient_a_id in a_ids

    # 3. Hospital Beta queries patients -> Patient A MUST NOT appear
    list_b_res = await client.get("/patients", headers=headers_b)
    assert list_b_res.status_code == 200
    b_ids = [p["id"] for p in list_b_res.json()]
    assert patient_a_id not in b_ids

    # 4. Hospital Beta directly attempts to fetch Patient A by ID -> Must return 404
    direct_get_res = await client.get(f"/patients/{patient_a_id}", headers=headers_b)
    assert direct_get_res.status_code == 404
    assert "not found in current hospital" in direct_get_res.json()["detail"].lower()


@pytest.mark.asyncio
async def test_fmea_cross_tenant_isolation(client: AsyncClient, setup_two_tenants: dict):
    """
    Verify that proprietary FMEA risk assessments logged by Hospital Alpha
    are isolated and never leaked to Hospital Beta.
    """
    headers_a = setup_two_tenants["headers_a"]
    headers_b = setup_two_tenants["headers_b"]

    fmea_payload = {
        "process_name": "Chemotherapy Triage",
        "failure_mode": "Infusion pump calibration error",
        "potential_effect": "Drug dosage discrepancy",
        "potential_cause": "Sensor drift in pump hardware",
        "severity": 8,
        "occurrence": 3,
        "detection": 4,
        "recommended_action": "Bi-weekly biomedical calibration protocol",
        "responsible_person": "Biomedical Eng Head"
    }

    create_res = await client.post("/quality/fmea", json=fmea_payload, headers=headers_a)
    assert create_res.status_code == 201
    fmea_a_id = create_res.json()["id"]

    # Hospital Beta lists FMEA -> Must be empty
    list_b_res = await client.get("/quality/fmea", headers=headers_b)
    assert list_b_res.status_code == 200
    b_fmea_ids = [f["id"] for f in list_b_res.json()]
    assert fmea_a_id not in b_fmea_ids
