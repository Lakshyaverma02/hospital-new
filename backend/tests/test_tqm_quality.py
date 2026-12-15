"""
MediFlow Automated Total Quality Management (TQM) Tests
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Tests TQM quality engineering modules:
- FMEA RPN formula: RPN = Severity x Occurrence x Detection
- Pareto 80/20 defect distribution calculation
- PDCA Kaizen workflow phase progression
"""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_fmea_rpn_calculation(client: AsyncClient, setup_two_tenants: dict):
    """
    Verify mathematical calculation of Risk Priority Number (RPN):
    Given Severity=8, Occurrence=5, Detection=4, RPN must equal 160.
    With residual Severity=4, Occurrence=2, Detection=2, Residual RPN must equal 16.
    """
    headers = setup_two_tenants["headers_a"]

    payload = {
        "process_name": "Blood Transfusion Handover",
        "failure_mode": "Cross-match tag misidentification",
        "potential_effect": "Hemolytic transfusion reaction",
        "potential_cause": "Double label printing on blood bags",
        "severity": 8,
        "occurrence": 5,
        "detection": 4,
        "recommended_action": "Barcode 2-factor scan verification at bedside",
        "responsible_person": "Blood Bank In-Charge",
        "residual_severity": 4,
        "residual_occurrence": 2,
        "residual_detection": 2
    }

    res = await client.post("/quality/fmea", json=payload, headers=headers)
    assert res.status_code == 201
    data = res.json()
    assert data["rpn"] == 160        # 8 * 5 * 4
    assert data["residual_rpn"] == 16 # 4 * 2 * 2


@pytest.mark.asyncio
async def test_pareto_defect_analysis(client: AsyncClient, setup_two_tenants: dict):
    """
    Verify Pareto 80/20 frequency calculation:
    Ensure defect categories are returned descending by frequency with cumulative sums.
    """
    headers = setup_two_tenants["headers_a"]

    # Log 3 Scheduling errors, 1 Billing correction
    for i in range(3):
        await client.post("/quality/defects", json={
            "category": "SCHEDULING_ERROR",
            "description": f"Scheduling latency incident #{i+1}",
            "root_cause_category": "PROCESS"
        }, headers=headers)

    await client.post("/quality/defects", json={
        "category": "BILLING_CORRECTION",
        "description": "Invoice tariff discount oversight",
        "root_cause_category": "SOFTWARE_CODE"
    }, headers=headers)

    # Query Pareto analysis
    pareto_res = await client.get("/quality/pareto", headers=headers)
    assert pareto_res.status_code == 200
    data = pareto_res.json()
    assert data["total_defects"] == 4
    assert len(data["items"]) == 2
    # First item must be Scheduling Error with 75%
    first_item = data["items"][0]
    assert "Scheduling" in first_item["category"]
    assert first_item["count"] == 3
    assert first_item["percentage"] == 75.0
    assert first_item["cumulative_percentage"] == 75.0

    second_item = data["items"][1]
    assert second_item["count"] == 1
    assert second_item["percentage"] == 25.0
    assert second_item["cumulative_percentage"] == 100.0
