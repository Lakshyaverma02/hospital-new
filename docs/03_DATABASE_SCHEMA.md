# MediFlow — Database Schema & Data Dictionary

**Project Title**: MediFlow — Intelligent Hospital Management System  
**Lead Software Architect**: Lakshya Verma  
**Roll Number**: 2410302032  
**Academic Background**: B.Tech Computer Science (AI/ML), Section B  
**Academic Foundation**: BBAT104 — Fundamentals of Total Quality Management (TQM)  
**Assigned Quality Goal**: Q10 — Improve Documentation  
**Document Revision**: 2.0 (Production Architecture)

---

## 1. Entity-Relationship Architecture

MediFlow uses relational normalization (3NF) to guarantee transactional integrity across multi-tenant hospital operations:

```mermaid
erDiagram
    HOSPITAL ||--o{ USER : employs
    HOSPITAL ||--o{ DEPARTMENT : maintains
    HOSPITAL ||--o{ PATIENT : registers
    HOSPITAL ||--o{ WARD : operates
    HOSPITAL ||--o{ MEDICINE : inventories
    HOSPITAL ||--o{ LAB_TEST : catalogs
    HOSPITAL ||--o{ FMEA_ASSESSMENT : audits
    HOSPITAL ||--o{ QUALITY_DEFECT : logs
    HOSPITAL ||--o{ PDCA_CYCLE : tracks

    USER ||--o| DOCTOR : qualifies_as
    USER ||--o| STAFF : qualifies_as

    DEPARTMENT ||--o{ DOCTOR : assigns
    DEPARTMENT ||--o{ STAFF : schedules

    PATIENT ||--o{ APPOINTMENT : books
    PATIENT ||--o{ MEDICAL_RECORD : owns
    PATIENT ||--o{ ADMISSION : admits
    PATIENT ||--o{ INVOICE : billed
    PATIENT ||--o{ LAB_ORDER : requisitions

    DOCTOR ||--o{ APPOINTMENT : consults
    DOCTOR ||--o{ MEDICAL_RECORD : authors
    DOCTOR ||--o{ ADMISSION : attends

    WARD ||--o{ BED : contains
    BED ||--o{ ADMISSION : allocates

    MEDICAL_RECORD ||--o{ PRESCRIPTION : issues
    PRESCRIPTION ||--o{ PRESCRIPTION_ITEM : prescribes
    MEDICINE ||--o{ MEDICINE_BATCH : stocks

    INVOICE ||--o{ INVOICE_ITEM : itemizes
    INVOICE ||--o{ PAYMENT : records

    LAB_ORDER ||--o{ LAB_RESULT : analyzes
    LAB_TEST ||--o{ LAB_RESULT : defines
```

---

## 2. Relational Table Specifications

### 2.1 Core Identity & Multi-Tenancy

#### `hospitals`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(36) | PRIMARY KEY | Universally Unique Tenant Identifier (UUID v4) |
| `name` | VARCHAR(255) | NOT NULL | Registered hospital organization name |
| `code` | VARCHAR(50) | UNIQUE, NOT NULL | Machine-readable facility code (e.g. `APEX-001`) |
| `email` | VARCHAR(255) | NOT NULL | Official primary administration email |
| `phone` | VARCHAR(50) | NOT NULL | Primary switchboard contact |
| `address` | TEXT | NULL | Physical campus location |
| `is_active` | BOOLEAN | DEFAULT TRUE | Multi-tenant tenant access toggle |
| `created_at` | TIMESTAMP | DEFAULT UTC_NOW | Registration timestamp |

#### `users`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(36) | PRIMARY KEY | User unique identifier |
| `hospital_id` | VARCHAR(36) | FK $\rightarrow$ `hospitals.id` | Scoped hospital tenant (NULL for Super Admin) |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Account login identifier |
| `password_hash` | VARCHAR(255) | NOT NULL | Salted bcrypt one-way password hash |
| `full_name` | VARCHAR(255) | NOT NULL | Legal practitioner or staff name |
| `role` | VARCHAR(50) | NOT NULL | RBAC Role (`SUPER_ADMIN` to `PATIENT`) |
| `is_active` | BOOLEAN | DEFAULT TRUE | Account login authorization status |

---

### 2.2 Clinical Operations & EMR

#### `patients`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(36) | PRIMARY KEY | System internal UUID |
| `hospital_id` | VARCHAR(36) | FK $\rightarrow$ `hospitals.id` | Tenant boundary key |
| `patient_id` | VARCHAR(50) | UNIQUE, NOT NULL | Human-readable Master Patient Index (e.g. `PAT-2026-0001`) |
| `first_name` | VARCHAR(100) | NOT NULL | Patient given name |
| `last_name` | VARCHAR(100) | NOT NULL | Patient surname |
| `date_of_birth`| DATE | NOT NULL | Exact date of birth for age verification |
| `gender` | VARCHAR(20) | NOT NULL | Gender identity |
| `phone` | VARCHAR(50) | NOT NULL | Raw contact phone number |
| `phone_normalized` | VARCHAR(50) | NOT NULL, INDEXED | Sanitized 10-digit number for Poka-Yoke duplicate checking |
| `is_merged` | BOOLEAN | DEFAULT FALSE | Flag indicating if this record was merged into a master profile |
| `merged_into_id` | VARCHAR(36) | FK $\rightarrow$ `patients.id` | Master patient target reference if merged |

#### `appointments`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(36) | PRIMARY KEY | Appointment UUID |
| `hospital_id` | VARCHAR(36) | FK $\rightarrow$ `hospitals.id` | Tenant boundary key |
| `appointment_number`| VARCHAR(50) | UNIQUE, NOT NULL | Sequential consultation voucher |
| `patient_id` | VARCHAR(36) | FK $\rightarrow$ `patients.id` | Patient reference |
| `doctor_id` | VARCHAR(36) | FK $\rightarrow$ `doctors.id` | Attending physician reference |
| `scheduled_date`| DATE | NOT NULL | Date of consultation |
| `time_slot` | VARCHAR(20) | NOT NULL | 30-minute block (e.g. `09:30-10:00`) |
| `status` | VARCHAR(30) | NOT NULL | Operational status (`SCHEDULED` to `COMPLETED`) |
| `check_in_time`| TIMESTAMP | NULL | Reception arrival timestamp |
| `consultation_start_time`| TIMESTAMP | NULL | Doctor consultation start timestamp |
| `waiting_time_minutes` | FLOAT | DEFAULT 0.0 | Calculated live waiting interval |

#### `medical_records`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(36) | PRIMARY KEY | EMR UUID |
| `hospital_id` | VARCHAR(36) | FK $\rightarrow$ `hospitals.id` | Tenant boundary key |
| `record_number`| VARCHAR(50) | UNIQUE, NOT NULL | Formal clinical record reference |
| `patient_id` | VARCHAR(36) | FK $\rightarrow$ `patients.id` | Patient reference |
| `doctor_id` | VARCHAR(36) | FK $\rightarrow$ `doctors.id` | Attending physician |
| `chief_complaint` | TEXT | NOT NULL | Primary patient symptom |
| `diagnosis_icd10` | VARCHAR(20) | NULL | Standardized WHO ICD-10 diagnostic code |
| `diagnosis_description`| TEXT | NOT NULL | Narrative diagnostic assessment |
| `treatment_plan` | TEXT | NOT NULL | Clinical management strategy |
| `is_signed` | BOOLEAN | DEFAULT FALSE | Physician digital sign-off lock |
| `signed_at` | TIMESTAMP | NULL | Signature timestamp |

#### `clinical_amendments`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(36) | PRIMARY KEY | Amendment UUID |
| `medical_record_id` | VARCHAR(36) | FK $\rightarrow$ `medical_records.id` | Locked EMR reference |
| `doctor_id` | VARCHAR(36) | FK $\rightarrow$ `doctors.id` | Amending physician |
| `reason_for_amendment` | TEXT | NOT NULL | Clinical justification for post-signature modification |
| `previous_content` | TEXT | NOT NULL | Snapshot of data prior to amendment |
| `amended_content` | TEXT | NOT NULL | Corrected clinical documentation |
| `amended_at` | TIMESTAMP | DEFAULT UTC_NOW | Exact legal timestamp |

---

### 2.3 TQM Quality Management Tables

#### `fmea_assessments`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(36) | PRIMARY KEY | FMEA UUID |
| `hospital_id` | VARCHAR(36) | FK $\rightarrow$ `hospitals.id` | Tenant boundary key |
| `process_name` | VARCHAR(255) | NOT NULL | Operational process (e.g. Medication Dispensing) |
| `failure_mode` | VARCHAR(255) | NOT NULL | Potential defect |
| `severity` | INT | NOT NULL (1–10) | Impact severity rating |
| `occurrence` | INT | NOT NULL (1–10) | Probability of failure occurrence |
| `detection` | INT | NOT NULL (1–10) | Inability to detect failure prior to impact |
| `rpn` | INT | NOT NULL | Risk Priority Number ($S \times O \times D$) |
| `recommended_action`| TEXT | NOT NULL | Poka-Yoke preventative countermeasure |
| `action_status`| VARCHAR(30) | NOT NULL | `OPEN`, `IN_PROGRESS`, `MITIGATED`, `CLOSED` |
| `residual_rpn` | INT | NULL | Calculated residual risk after mitigation |

#### `quality_defects`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(36) | PRIMARY KEY | Defect UUID |
| `hospital_id` | VARCHAR(36) | FK $\rightarrow$ `hospitals.id` | Tenant boundary key |
| `defect_id` | VARCHAR(50) | UNIQUE, NOT NULL | Sequential defect code (e.g. `DEF-2026-0001`) |
| `category` | VARCHAR(100) | NOT NULL | Defect classification for Pareto analysis |
| `severity` | VARCHAR(20) | NOT NULL | `CRITICAL`, `HIGH`, `MEDIUM`, `LOW` |
| `root_cause_category`| VARCHAR(50) | NULL | Ishikawa discipline (`PEOPLE`, `PROCESS`, `CODE`, `INFRASTRUCTURE`) |
| `corrective_action`| TEXT | NULL | Implemented preventative fix |
| `status` | VARCHAR(30) | NOT NULL | `REPORTED`, `INVESTIGATING`, `VERIFIED`, `CLOSED` |
