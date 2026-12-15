"""
MediFlow — Intelligent Hospital Management System
FastAPI Enterprise Application Entry Point
Author: Lakshya Verma (Roll No: 2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This is the primary ASGI application instance configuring:
- High-performance asynchronous REST endpoints
- Multi-tenant tenant boundary security middleware
- Strict Cross-Origin Resource Sharing (CORS) policies
- Automatic database schema verification and seed loading on startup
- OpenAPI interactive Swagger / ReDoc documentation
"""

import sys
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.api.v1.router import api_router
from app.seed.demo_data import seed_all


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application startup and shutdown lifecycle management.
    Initializes database schema and automatically provisions initial demonstration data.
    """
    print(f"[*] Starting {settings.APP_NAME} v{settings.VERSION} [{settings.APP_ENV}]...")
    # Initialize all SQLAlchemy ORM tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("[*] Database schema initialized successfully.")

    # Automatically seed demonstration data if needed
    try:
        await seed_all()
    except Exception as e:
        print(f"[!] Warning during seed provisioning: {e}", file=sys.stderr)

    yield

    print(f"[*] Shutting down {settings.APP_NAME} ASGI server...")
    await engine.dispose()


app = FastAPI(
    title=f"{settings.APP_NAME} — Intelligent Hospital Management SaaS",
    description="""
    ## MediFlow Healthcare ERP & Total Quality Management (TQM) Platform
    
    Developed for institutional healthcare administration, operational optimization,
    and measurable quality engineering.
    
    ### Academic & Institutional Metadata
    - **Project Owner**: Lakshya Verma
    - **Roll Number**: 2410302032
    - **Department**: B.Tech Computer Science (AI/ML), Section B
    - **Academic Course**: BBAT104 — Fundamentals of Total Quality Management
    - **Assigned Quality Goal**: Q10 — Improve Documentation
    
    ### Key Architectural Capabilities
    - **Multi-Tenant SaaS**: Complete isolation between hospital healthcare facilities.
    - **Poka-Yoke Error Prevention**: Normalized duplicate patient detection and double-booking locks.
    - **EMR & Audit Compliance**: Append-only clinical amendments and signed records.
    - **TQM Engine**: Live FMEA risk registers (RPN), SIPOC, CTQ trees, Pareto 80/20 analysis, Ishikawa diagrams, and PDCA cycles.
    """,
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Cross-Origin Resource Sharing (CORS) Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """
    Centralized exception shield preventing internal stack trace disclosure
    to client browsers while returning clear, structured operational error responses.
    """
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "InternalServerError",
            "message": "An unexpected error occurred while processing the healthcare transaction.",
            "detail": str(exc) if settings.DEBUG else None
        }
    )


# Mount API version 1 router
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/health", tags=["System Health"])
async def health_check():
    """System health check endpoint for monitoring and uptime probes."""
    return {
        "status": "healthy",
        "application": settings.APP_NAME,
        "version": settings.VERSION,
        "environment": settings.APP_ENV,
        "academic_quality_goal": "Q10 - Improve Documentation"
    }


@app.get("/", tags=["System Root"])
async def root():
    """Root platform discovery landing response."""
    return {
        "name": settings.APP_NAME,
        "tagline": "Intelligent Hospital Management & Total Quality Management SaaS",
        "documentation": "/docs",
        "redoc": "/redoc",
        "api_v1": settings.API_V1_STR,
        "project_owner": "Lakshya Verma (2410302032)"
    }
