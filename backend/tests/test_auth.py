"""
MediFlow Automated Authentication Tests
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Verifies user onboarding, password hashing, token issuance, and protected profile access.
"""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_user_registration_and_login(client: AsyncClient, setup_two_tenants: dict):
    """
    Test end-to-end authentication:
    1. Register user
    2. Login with credentials to obtain JWT token
    3. Access protected /auth/me profile
    4. Verify incorrect password rejection
    """
    # 1. Register new clinical user
    reg_payload = {
        "email": "dr.kabir@alpha.org",
        "password": "SecurePassword123!",
        "full_name": "Dr. Kabir Roy",
        "role": "DOCTOR",
        "hospital_id": setup_two_tenants["hosp_a_id"]
    }
    reg_res = await client.post("/auth/register", json=reg_payload)
    assert reg_res.status_code == 201
    user_data = reg_res.json()
    assert user_data["email"] == "dr.kabir@alpha.org"
    assert user_data["role"] == "DOCTOR"

    # 2. Login with correct credentials
    login_res = await client.post("/auth/login", json={
        "email": "dr.kabir@alpha.org",
        "password": "SecurePassword123!"
    })
    assert login_res.status_code == 200
    token_data = login_res.json()
    assert "access_token" in token_data
    token = token_data["access_token"]

    # 3. Access protected profile
    me_res = await client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    me_data = me_res.json()
    assert me_data["full_name"] == "Dr. Kabir Roy"

    # 4. Reject invalid password
    bad_login = await client.post("/auth/login", json={
        "email": "dr.kabir@alpha.org",
        "password": "WrongPassword!"
    })
    assert bad_login.status_code == 401
