# MediFlow — Software Requirements Specification (SRS)

**Project Title**: MediFlow — Intelligent Hospital Management System  
**Lead Software Architect**: Lakshya Verma  
**Roll Number**: 2410302032  
**Academic Background**: B.Tech Computer Science (AI/ML), Section B  
**Academic Foundation**: BBAT104 — Fundamentals of Total Quality Management (TQM)  
**Assigned Quality Goal**: Q10 — Improve Documentation  
**Product Category**: Healthcare SaaS / Enterprise Hospital ERP  
**Document Revision**: 2.0 (Production Architecture)

---

## 1. Executive Summary & Problem Formulation

Modern healthcare institutions face systematic operational deficits that directly impair clinical outcomes and institutional sustainability:
1. **Excessive Patient Waiting Times**: Outpatient queues frequently average 45–90 minutes, leading to patient dissatisfaction and clinician fatigue.
2. **Duplicate Patient Registrations**: Fragmented electronic and paper records result in duplicate medical charts (6–12% industry baseline), risking adverse drug interactions and redundant diagnostics.
3. **Appointment Scheduling Conflicts**: Double-booking errors and lack of doctor timetable synchronization cause clinic congestion.
4. **Disjointed Electronic Medical Records (EMR)**: Physicians face unintuitive interfaces, manual billing handoffs, and lack of structured ICD-10 diagnostic coding.
5. **Inpatient Bed Allocation Friction**: Inability to visualize real-time ward bed states leads to admission delays and emergency boarding.
6. **Medication Dispensation & Inventory Errors**: Pharmacy stock-outs, untracked lot numbers, and dispensing of expired medications.
7. **Disputed Hospital Invoicing**: Manual tariff entry results in billing disputes, delayed insurance reconciliation, and lost revenue.
8. **Fragmented Documentation & Lack of SOPs**: Healthcare workers lack context-sensitive guidance, leading to standard operating procedure (SOP) violations.

MediFlow resolves these foundational challenges through an integrated, multi-tenant cloud SaaS platform incorporating classical **Total Quality Management (TQM)** methods (Deming, Juran, Ishikawa, Shingo) and software-level **Poka-Yoke** (mistake-proofing) mechanisms.

---

## 2. Product Scope & Stakeholder Personas

MediFlow supports nine distinct user roles across multi-facility hospital tenants:

| Role Code | Role Name | System Access Scope | Primary Operational Mandate |
| :--- | :--- | :--- | :--- |
| `SUPER_ADMIN` | Platform Super Admin | Cross-tenant platform level (isolated from patient EMR) | Tenant provisioning, SaaS subscription tier management, system telemetry audit. |
| `HOSPITAL_ADMIN` | Hospital Administrator | Facility-level tenant scope | Hospital profile, doctor onboarding, clinical department structure, ward beds, staff rosters. |
| `DOCTOR` | Medical Practitioner | Clinical tenant scope | Outpatient consultation queue, ICD-10 diagnosis, e-prescribing, lab requisitions, EMR signing. |
| `NURSE` | Inpatient Care Nurse | Clinical ward scope | Inpatient bed monitoring, vital signs triage, medication administration records (MAR). |
| `RECEPTIONIST` | Front Desk Clerk | Operational reception scope | Patient demographic entry, Poka-Yoke duplicate checking, appointment scheduling, queue arrival check-in. |
| `PHARMACIST` | Hospital Pharmacist | Formulary & warehouse scope | Medication batch tracking, expiry date monitoring, electronic prescription dispensing. |
| `LAB_STAFF` | Laboratory Technician | Diagnostic laboratory scope | Specimen collection, quantitative analyte result entry, panic range flagging, pathologist sign-off. |
| `BILLING_STAFF` | Accounts Officer | Financial accounting scope | Consolidated itemized invoicing, payment reconciliation (Cash, Card, UPI, Insurance), GST receipts. |
| `PATIENT` | Healthcare Consumer | Self-service patient portal | Consultation slot booking, verified lab report download, invoice receipts, visit history. |

---

## 3. Functional Requirements

### 3.1 Tenant Isolation & Security
- **FR-SEC-01**: Every operational database record must store an immutable `hospital_id`.
- **FR-SEC-02**: Tenant scoping must be enforced at the server controller dependency layer (`get_tenant_hospital_id`) and verified in every query.
- **FR-SEC-03**: Cross-tenant data leakage is categorically prevented across search, exports, background tasks, and reports.
- **FR-SEC-04**: Passwords must be hashed using salted bcrypt. JWT tokens must be signed with HS256 and verified on every protected route.

### 3.2 Patient Management & Poka-Yoke Error-Proofing
- **FR-PAT-01**: Patient phone numbers must be sanitized by stripping non-numeric symbols and standardizing country code prefixes for uniform 10-digit indexing.
- **FR-PAT-02**: Real-time duplicate screening must occur on phone number matches and combined `(First Name, Last Name, Date of Birth)` string distance heuristics.
- **FR-PAT-03**: Patient record merge must safely re-link historical appointments, EMRs, lab tests, and invoices to the master profile while archiving the duplicate record with audit lineage.

### 3.3 Appointment Scheduling & Live Waiting Time Telemetry
- **FR-APT-01**: The system must enforce atomic slot locks to prevent double-booking the same physician on overlapping timestamps.
- **FR-APT-02**: Status progression follows: `SCHEDULED` $\rightarrow$ `CONFIRMED` $\rightarrow$ `CHECKED_IN` $\rightarrow$ `IN_CONSULTATION` $\rightarrow$ `COMPLETED`.
- **FR-APT-03**: Real-time waiting time calculation must measure elapsed minutes from arrival (`CHECKED_IN`) to consultation start (`IN_CONSULTATION`).

### 3.4 Electronic Medical Records (EMR) & Clinical Governance
- **FR-EMR-01**: Physicians record Chief Complaint, ICD-10 diagnosis code, objective findings, and structured e-prescriptions.
- **FR-EMR-02**: Finalized clinical records must be digitally signed with practitioner credentials.
- **FR-EMR-03**: Signed records are immutable. Post-signature corrections must be entered as timestamped append-only Clinical Amendments.

### 3.5 Inpatient Ward & Bed Board Management
- **FR-ADM-01**: Real-time bed occupancy board across ICU, General Ward, Pediatric, and Deluxe Private rooms.
- **FR-ADM-02**: Database constraints prevent admitting more than one patient to any individual bed concurrently.
- **FR-ADM-03**: Discharging a patient automatically frees the bed and generates a formalized discharge summary.

### 3.6 Diagnostic Laboratory Workflow
- **FR-LAB-01**: Requisition queue managing specimen accessioning: `ORDERED` $\rightarrow$ `SAMPLE_COLLECTED` $\rightarrow$ `PROCESSING` $\rightarrow$ `PENDING_VERIFICATION` $\rightarrow$ `COMPLETED`.
- **FR-LAB-02**: Measured analyte results must compare against standard reference ranges and flag out-of-bounds readings (`HIGH`, `LOW`, `CRITICAL`).
- **FR-LAB-03**: Diagnostic reports generate cryptographically authenticated, downloadable PDF summaries.

### 3.7 Pharmacy Formulary & Batch Expiry Tracking
- **FR-PHM-01**: Inventory tracked down to manufacturer batch lot and expiration date.
- **FR-PHM-02**: Batches expiring within 30 days trigger warning flags. Expired batches are blocked from dispensing.
- **FR-PHM-03**: Stock below defined `reorder_level` triggers TQM inventory discrepancy alerts.

### 3.8 Billing, Payments & PDF Invoicing
- **FR-BIL-01**: Itemized tariffs consolidating consultations, laboratory tests, ward bed days, and pharmacy items.
- **FR-BIL-02**: Automated calculation of subtotal, discounts, GST/tax, paid amounts, and outstanding balances.
- **FR-BIL-03**: One-click generation of authoritative, print-ready PDF invoice receipts.

### 3.9 Total Quality Management (TQM) Quality Center
- **FR-TQM-01**: FMEA risk register calculating Risk Priority Number ($RPN = \text{Severity} \times \text{Occurrence} \times \text{Detection}$).
- **FR-TQM-02**: Critical to Quality (CTQ) metrics dynamically wired to live consultation waiting times.
- **FR-TQM-03**: Pareto 80/20 analysis calculating cumulative defect shares from operational checksheets.
- **FR-TQM-04**: Ishikawa Cause-and-Effect diagrams across People, Process, Software Code, and Infrastructure.
- **FR-TQM-05**: Plan-Do-Check-Act (PDCA) Kaizen continuous improvement tracker.
- **FR-TQM-06**: Production of certified TQM Audit PDF report.

---

## 4. Non-Functional Requirements (NFRs)

- **Performance**: Sub-250ms API endpoint response time under 100 concurrent simulated queries.
- **Reliability**: 99.9% uptime SLA with transaction rollback safety on failure.
- **Security & Privacy**: Strict tenant data isolation; sensitive credentials stored exclusively in environment variables; zero logging of PHI (Protected Health Information).
- **Usability (WCAG 2.2 AA)**: Responsive layout functional on desktop, tablet, and mobile with high-contrast dark/light mode toggle.
- **Documentation (Goal Q10)**: In-app 9-role user manuals, context-aware FAQs, comprehensive technical guides, and code comments.
