# MediFlow — System Architecture & Engineering Design

**Project Title**: MediFlow — Intelligent Hospital Management System  
**Lead Software Architect**: Lakshya Verma  
**Roll Number**: 2410302032  
**Academic Background**: B.Tech Computer Science (AI/ML), Section B  
**Academic Foundation**: BBAT104 — Fundamentals of Total Quality Management (TQM)  
**Assigned Quality Goal**: Q10 — Improve Documentation  
**Product Category**: Healthcare SaaS / Enterprise Hospital ERP  
**Document Revision**: 2.0 (Production Architecture)

---

## 1. Architectural Philosophy & Strategy

MediFlow employs a **Modular Monolith** architecture designed for enterprise healthcare operations. This pattern guarantees transactional consistency across clinical, financial, and pharmaceutical domains while eliminating the network latency, operational overhead, and distributed transaction failure risks of premature microservices.

```mermaid
graph TD
    subgraph Client_Tier [Client Presentation Tier (Next.js 14 App Router)]
        UI_Dash[Executive & Clinical Dashboards]
        UI_EMR[EMR & Prescription Engine]
        UI_TQM[TQM Center: FMEA, Pareto, Ishikawa, PDCA]
        UI_Ops[Admissions, Pharmacy, Labs, Invoicing]
    end

    subgraph API_Gateway [FastAPI Asynchronous Gateway]
        CORS[CORS & Rate Limiter]
        AuthGuard[JWT & Salted Bcrypt RBAC Guard]
        TenantGuard[Tenant Scoping & Hospital-ID Enforcer]
    end

    subgraph Service_Domains [Modular Business Logic Services]
        Svc_Patient[Patient Registration & Poka-Yoke Merge]
        Svc_Appt[Appointment Scheduler & Conflict Lock]
        Svc_EMR[EMR Signing & Append-Only Amendments]
        Svc_Inpatient[Ward Bed Occupancy Board]
        Svc_Pharm[Medication Batch Expiry & Stock Discrepancy]
        Svc_Lab[Diagnostic Requisitions & Panic Value Flagging]
        Svc_Billing[Itemized Tariff Calculation & PDF Receipts]
        Svc_TQM[FMEA RPN Engine & Pareto Defect Analytics]
    end

    subgraph Storage_Tier [Data & Persistence Tier]
        DB[(PostgreSQL / SQLite Dual Engine via SQLAlchemy 2.0)]
        PDFEngine[ReportLab Cryptographic PDF Generation Engine]
    end

    UI_Dash -->|HTTPS / JSON REST| CORS
    UI_EMR -->|HTTPS / JSON REST| CORS
    UI_TQM -->|HTTPS / JSON REST| CORS
    UI_Ops -->|HTTPS / JSON REST| CORS

    CORS --> AuthGuard --> TenantGuard
    TenantGuard --> Service_Domains

    Service_Domains --> DB
    Svc_Billing --> PDFEngine
    Svc_Lab --> PDFEngine
    Svc_TQM --> PDFEngine
```

---

## 2. Multi-Tenant SaaS Isolation Paradigm

Data privacy in healthcare is paramount. MediFlow enforces **Multi-Tenant Logical Partitioning with Strict Defense-in-Depth Application Scoping**:

1. **Database Partitioning**: Every tenant table (`patients`, `appointments`, `medical_records`, `invoices`, etc.) incorporates an indexed `hospital_id` foreign key.
2. **Server Controller Enforcement**: Tenant context is resolved dynamically from authenticated user JWT claims via FastAPI's `get_tenant_hospital_id` dependency. The frontend cannot spoof or supply an arbitrary tenant ID.
3. **Defense-in-Depth RLS Compatibility**: The ORM layer enforces `where(Model.hospital_id == current_hospital_id)` on every select, update, and delete query, ensuring that Hospital A can never access records from Hospital B.

---

## 3. Technology Stack & Component Justification

### 3.1 Frontend Tier
- **Framework**: Next.js 14 with App Router (Server-side rendering, client navigation, strict TypeScript).
- **Styling**: Tailwind CSS with enterprise color palettes (Deep Navy `#0f172a`, Teal `#0f766e`, Cyan `#06b6d4`, Rose `#e11d48`).
- **Icons & Visuals**: Lucide Icons for clean, accessible visual cues.
- **Data Visualization**: Recharts for live OPD doctor wait-time telemetry and the 80/20 Pareto defect distribution.
- **Client Networking**: Axios client with centralized request/response interceptors for token resolution and automated session redirect.

### 3.2 Backend API Tier
- **Framework**: Python 3.14 FastAPI Async Monolith.
- **Validation**: Pydantic v2 schemas providing compile-time and runtime type validation.
- **ORM**: SQLAlchemy 2.0 Async engine supporting asynchronous greenlet queries.
- **PDF Generation**: ReportLab 5.1 delivering vector-rendered, tamper-evident clinical reports and itemized invoices.
- **Testing**: Pytest with `pytest-asyncio` covering unit and integration testing of scheduling locks, duplicate merging, FMEA RPN math, and tenant isolation.

### 3.3 Database Tier
- **Production Target**: Managed PostgreSQL with indexed foreign keys and transaction isolation.
- **Development & Fallback**: Asynchronous SQLite via `aiosqlite` with enforced `PRAGMA foreign_keys = ON;`.
- **Schema Lineage**: Alembic migrations tracking schema evolution.

---

## 4. Key Architectural Patterns

### 4.1 Poka-Yoke Error-Proofing Architecture
The system prevents operational mistakes at the software design level:
- **Phone Normalization**: Strips non-digit characters and country code prefixes to standardize a 10-digit primary search key.
- **Duplicate Detection**: Combines exact phone matching with SequenceMatcher string distance heuristics on `(First Name, Last Name, DOB)`.
- **Double-Booking Atomic Lock**: Database-level queries ensure no overlapping consultation slots exist for the designated physician.
- **Signed EMR Immutability**: Finalized clinical notes cannot be updated; modifications must be appended as signed `ClinicalAmendment` records.

### 4.2 Live CTQ Waiting Time Synchronization
Unlike static prototypes, patient waiting time is actively measured:
$$\text{Waiting Time (min)} = \frac{T_{\text{Start Consultation}} - T_{\text{Arrival Check-In}}}{60}$$
The computed average dynamically streams to the executive dashboard and updates the Critical to Quality (CTQ) waiting performance metric against the institutional upper specification limit ($\le 20 \text{ min}$).
