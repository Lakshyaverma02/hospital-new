"""
MediFlow Automated Test Configuration and Fixtures
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Provides in-memory SQLite async database engine, mock sessions,
and pre-authenticated test clients for multi-tenant security verification.
"""

import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool
from app.core.database import Base, get_db
from app.core.security import create_access_token, get_password_hash
from app.models.tenant import Tenant
from app.models.hospital import Hospital
from app.models.user import User, UserRole
from app.main import app

# In-memory SQLite async engine for lightning fast, isolated unit tests
TEST_DB_URL = "sqlite+aiosqlite:///:memory:"

test_engine = create_async_engine(
    TEST_DB_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)

TestSessionLocal = async_sessionmaker(
    bind=test_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)


@pytest_asyncio.fixture(scope="function", autouse=True)
async def init_test_db():
    """Create in-memory schema per test function for complete test isolation."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest_asyncio.fixture
async def db_session():
    """Yield clean transaction-scoped database session."""
    async with TestSessionLocal() as session:
        yield session
        await session.rollback()


@pytest_asyncio.fixture
async def client(db_session: AsyncSession):
    """Yield AsyncClient wired to test database engine."""
    async def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver/api/v1") as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest_asyncio.fixture
async def setup_two_tenants(db_session: AsyncSession):
    """
    Setup two completely distinct hospital tenants (Hospital Alpha and Hospital Beta)
    with admin accounts to rigorously test cross-tenant data isolation.
    """
    # Tenant 1: Hospital Alpha
    t1 = Tenant(id="TENANT-A", name="Healthcare Network Alpha", slug="alpha-net", contact_email="admin@alpha.org")
    h1 = Hospital(id="HOSP-A", tenant_id="TENANT-A", code="HOSP-A", name="Hospital Alpha", phone="+91 11 1111 1111", email="info@alpha.org")
    u1 = User(
        id="usr_admin_a",
        email="admin@alpha.org",
        hashed_password=get_password_hash("AlphaPass123!"),
        full_name="Admin Alpha",
        role=UserRole.HOSPITAL_ADMIN,
        hospital_id="HOSP-A",
        is_active=True
    )

    # Tenant 2: Hospital Beta
    t2 = Tenant(id="TENANT-B", name="Healthcare Network Beta", slug="beta-net", contact_email="admin@beta.org")
    h2 = Hospital(id="HOSP-B", tenant_id="TENANT-B", code="HOSP-B", name="Hospital Beta", phone="+91 22 2222 2222", email="info@beta.org")
    u2 = User(
        id="usr_admin_b",
        email="admin@beta.org",
        hashed_password=get_password_hash("BetaPass123!"),
        full_name="Admin Beta",
        role=UserRole.HOSPITAL_ADMIN,
        hospital_id="HOSP-B",
        is_active=True
    )

    db_session.add_all([t1, h1, u1, t2, h2, u2])
    await db_session.commit()

    token_a = create_access_token(subject=u1.id, role=u1.role.value, hospital_id=h1.id)
    token_b = create_access_token(subject=u2.id, role=u2.role.value, hospital_id=h2.id)

    return {
        "hosp_a_id": "HOSP-A",
        "hosp_b_id": "HOSP-B",
        "token_a": token_a,
        "token_b": token_b,
        "headers_a": {"Authorization": f"Bearer {token_a}"},
        "headers_b": {"Authorization": f"Bearer {token_b}"}
    }
