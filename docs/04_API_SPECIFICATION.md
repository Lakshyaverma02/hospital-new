# MediFlow — API Specification & Integration Reference

**Project Title**: MediFlow — Intelligent Hospital Management System  
**Lead Software Architect**: Lakshya Verma  
**Roll Number**: 2410302032  
**Academic Background**: B.Tech Computer Science (AI/ML), Section B  
**Academic Foundation**: BBAT104 — Fundamentals of Total Quality Management (TQM)  
**Assigned Quality Goal**: Q10 — Improve Documentation  
**API Protocol**: RESTful JSON over HTTPS | Base URL: `/api/v1`  
**Document Revision**: 2.0 (Production Architecture)

---

## 1. Authentication & Tenant Resolution

All protected routes require an HTTP Bearer JWT token in the `Authorization` header or an `access_token` HttpOnly session cookie:
```http
Authorization: Bearer <JWT_TOKEN>
```
The token payload encodes:
```json
{
  "sub": "user-uuid-v4",
  "role": "DOCTOR",
  "hospital_id": "hospital-uuid-v4",
  "exp": 1740000000
}
```
Every request resolves the caller's tenant boundary via `hospital_id`. Supplying a foreign tenant identifier is rejected with `403 Forbidden`.

---

## 2. API Endpoint Directory

### 2.1 Identity, RBAC & Provisioning (`/auth`, `/hospitals`)
| HTTP Method | Endpoint | Authorized Roles | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | Authenticates credentials and returns JWT Bearer token. |
| `GET` | `/auth/me` | Authenticated | Returns authenticated user profile and permissions. |
| `POST` | `/auth/logout` | Authenticated | Invalidates browser session cookies. |
| `GET` | `/hospitals` | Authenticated | Lists accessible facilities (`SUPER_ADMIN` sees all; tenants see own). |
| `POST` | `/hospitals` | `SUPER_ADMIN` | Provisions a new hospital tenant partition. |

---

### 2.2 Patient Operations & Poka-Yoke Duplicate Screening (`/patients`)
| HTTP Method | Endpoint | Authorized Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/patients` | Clinical/Admin | Queries registered patients with name, phone, or MRN search. |
| `GET` | `/patients/{id}` | Clinical/Admin/Patient | Retrieves complete demographic and medical record summary. |
| `POST` | `/patients` | Receptionist/Admin | Registers a new patient with automatic Poka-Yoke duplicate checks. |
| `POST` | `/patients/merge` | Admin/Receptionist | Unifies duplicate patient profile into a designated master ID. |

---

### 2.3 Appointments & Waiting Time Telemetry (`/appointments`)
| HTTP Method | Endpoint | Authorized Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/appointments` | Clinical/Admin | Lists appointments filtered by doctor, date, or status. |
| `POST` | `/appointments` | Receptionist/Doctor/Patient | Schedules consultation with atomic double-booking lock. |
| `PATCH` | `/appointments/{id}/check-in` | Receptionist/Nurse | Records arrival timestamp and initiates waiting time tracking. |
| `PATCH` | `/appointments/{id}/start-consultation` | Doctor | Marks consultation start and finalizes waiting duration. |
| `PATCH` | `/appointments/{id}/complete` | Doctor | Concludes consultation session. |

---

### 2.4 Clinical Electronic Medical Records (`/emr`)
| HTTP Method | Endpoint | Authorized Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/emr/patients/{patient_id}` | Doctor/Nurse/Patient | Fetches patient longitudinal medical record timeline. |
| `POST` | `/emr/consultations` | Doctor | Records chief complaint, ICD-10 diagnosis, and prescription. |
| `POST` | `/emr/records/{id}/sign` | Doctor | Digitally signs clinical chart, locking record against edits. |
| `POST` | `/emr/records/{id}/amendments` | Doctor | Appends a legally documented clinical amendment to a signed chart. |

---

### 2.5 Diagnostic Laboratory Workflow (`/laboratory`)
| HTTP Method | Endpoint | Authorized Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/laboratory/tests` | Clinical/Admin | Returns hospital diagnostic test catalog and tariffs. |
| `POST` | `/laboratory/tests` | Lab Staff/Admin | Adds a diagnostic analyte test to the facility catalog. |
| `GET` | `/laboratory/orders` | Lab Staff/Doctor | Lists laboratory requisitions and sample accessioning queues. |
| `POST` | `/laboratory/orders` | Doctor/Admin | Requisitions diagnostic tests with clinical indication and urgency. |
| `PATCH`| `/laboratory/orders/{id}/status` | Lab Staff | Transitions workflow: `SAMPLE_COLLECTED`, `PROCESSING`. |
| `POST` | `/laboratory/orders/{id}/results` | Lab Staff | Logs quantitative analyte readings with reference range flagging. |
| `POST` | `/laboratory/orders/{id}/verify` | Lab Staff/Doctor | Authorizes pathologist release of diagnostic results. |
| `GET` | `/laboratory/orders/{id}/pdf` | Clinical/Patient | Downloads certified diagnostic report in PDF format. |

---

### 2.6 Pharmacy & Medication Formulary (`/pharmacy`)
| HTTP Method | Endpoint | Authorized Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/pharmacy/medicines` | Clinical/Pharmacy | Lists medication formulary with stock and low-stock filter. |
| `POST` | `/pharmacy/medicines` | Pharmacist/Admin | Registers pharmaceutical formulary item and initial batch lot. |
| `GET` | `/pharmacy/batches/expiring` | Pharmacist/Admin | Identifies batches expiring within 30 days for proactive recall. |
| `POST` | `/pharmacy/dispense` | Pharmacist | Dispenses prescription items, verifying lot and decrementing stock. |

---

### 2.7 Invoicing & PDF Financial Receipts (`/billing`)
| HTTP Method | Endpoint | Authorized Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/billing/invoices` | Billing/Admin | Queries itemized invoice ledger. |
| `POST` | `/billing/invoices` | Billing/Admin | Generates itemized hospital invoice. |
| `POST` | `/billing/invoices/{id}/payments` | Billing Staff | Records payment transaction (Cash, Card, UPI, Gateway). |
| `GET` | `/billing/invoices/{id}/pdf` | Billing/Patient | Generates official, print-ready PDF invoice receipt. |

---

### 2.8 Total Quality Management (TQM) Quality Center (`/quality`)
| HTTP Method | Endpoint | Authorized Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/quality/dashboard` | Admin/Quality Lead | Computes live quality indicators (Avg Wait, RPN risks, PDCA). |
| `GET` | `/quality/fmea` | Quality Lead/Admin | Returns FMEA risk register sorted by RPN descending. |
| `POST` | `/quality/fmea` | Quality Lead/Admin | Registers failure mode; automates $RPN = S \times O \times D$. |
| `PUT` | `/quality/fmea/{id}` | Quality Lead/Admin | Updates mitigation action and computes residual risk. |
| `GET` | `/quality/sipoc` | All Staff | Retrieves visual SIPOC operational process architecture. |
| `POST` | `/quality/sipoc` | Quality Lead/Admin | Maps process boundaries across S-I-P-O-C. |
| `GET` | `/quality/ctq` | All Staff | Streams Voice of Customer trees tied to live waiting times. |
| `POST` | `/quality/ctq` | Quality Lead/Admin | Defines measurable CTQ characteristics and targets. |
| `GET` | `/quality/defects` | Quality Lead/Admin | Queries operational defect checksheet logs. |
| `POST` | `/quality/defects` | All Staff | Logs an observed operational defect across 4 Ishikawa disciplines. |
| `GET` | `/quality/pareto` | Quality Lead/Admin | Computes Pareto 80/20 distribution with cumulative percentages. |
| `GET` | `/quality/fishbone` | Quality Lead/Admin | Returns Ishikawa Cause-and-Effect diagrams. |
| `POST` | `/quality/fishbone` | Quality Lead/Admin | Builds 4-branch root cause diagram (People, Process, Code, Infra).|
| `GET` | `/quality/pdca` | All Staff | Lists Kaizen cycles across PLAN, DO, CHECK, ACT phases. |
| `POST` | `/quality/pdca` | Quality Lead/Admin | Initiates Plan-Do-Check-Act improvement cycle. |
| `PUT` | `/quality/pdca/{id}` | Quality Lead/Admin | Advances cycle stage through Deming Kaizen progression. |
| `GET` | `/quality/report/pdf` | Admin/Quality Lead | Renders comprehensive TQM Audit & Governance PDF report. |
