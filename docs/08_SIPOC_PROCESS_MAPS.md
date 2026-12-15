# MediFlow — SIPOC Process Architecture Maps

**Project Title**: MediFlow — Intelligent Hospital Management System  
**Lead Software Architect**: Lakshya Verma  
**Roll Number**: 2410302032  
**Academic Background**: B.Tech Computer Science (AI/ML), Section B  
**Academic Foundation**: BBAT104 — Fundamentals of Total Quality Management (TQM)  
**Assigned Quality Goal**: Q10 — Improve Documentation  
**Document Revision**: 2.0 (Production Architecture)

---

## 1. Overview of the SIPOC Methodology

**SIPOC** (Suppliers, Inputs, Process, Outputs, Customers) is a high-level process mapping tool used in Total Quality Management to define the scope, boundaries, dependencies, and stakeholders of an operational workflow before detailed optimization.

In MediFlow, SIPOC diagrams provide clear operational interfaces between departments, preventing miscommunication and missing handoffs.

---

## 2. Core Clinical SIPOC Architecture

### 2.1 Outpatient Care & Consultation Workflow

```mermaid
flowchart LR
    subgraph Suppliers
        S1[Referring Physicians]
        S2[Patient Self-Referral]
        S3[Diagnostic Laboratories]
    end

    subgraph Inputs
        I1[Patient Demographics]
        I2[Vital Signs & Triage Data]
        I3[Prior Medical History]
        I4[Insurance Details]
    end

    subgraph Process
        P1[1. Poka-Yoke Registration]
        P2[2. Slot Conflict Validation]
        P3[3. Arrival Check-In & Wait Clock]
        P4[4. Physician Consultation & ICD-10]
        P5[5. Digital EMR Signature]
    end

    subgraph Outputs
        O1[Signed EMR Record]
        O2[Electronic Prescription]
        O3[Diagnostic Lab Orders]
        O4[Consultation Tariff Invoice]
    end

    subgraph Customers
        C1[Outpatient]
        C2[Hospital Pharmacy]
        C3[Diagnostic Center]
        C4[Medical Audit Committee]
    end

    Suppliers --> Inputs --> Process --> Outputs --> Customers
```

| Dimension | Description |
| :--- | :--- |
| **Suppliers (S)** | Referring doctors, walk-in patients, corporate health partners, external pathology labs. |
| **Inputs (I)** | Identity proof, 10-digit phone number, symptom narrative, baseline vitals (BP, SpO2, Temp), insurance policy. |
| **Process Steps (P)** | 1. Front-desk phone normalization and duplicate candidate screening.<br>2. Slot conflict checking and appointment booking.<br>3. Arrival check-in initiating the live waiting time counter.<br>4. Physician clinical history, ICD-10 diagnosis, and electronic prescribing.<br>5. Digital sign-off locking the medical record. |
| **Outputs (O)** | Digitally signed clinical note, structured e-prescription, diagnostic requisition, itemized OPD invoice. |
| **Customers (C)** | Patient, attending clinical team, dispensing pharmacist, laboratory technician, hospital billing. |

---

### 2.2 Inpatient Admission & Bed Allocation Workflow

| Dimension | Description |
| :--- | :--- |
| **Suppliers (S)** | Emergency department, outpatient clinics, surgical operating theaters. |
| **Inputs (I)** | Admission requisition order, provisional diagnosis, patient ward preference (ICU, Private, Semi-private). |
| **Process Steps (P)** | 1. Verification of clinical admission order by attending physician.<br>2. Ward bed board inquiry for available beds matching clinical acuity.<br>3. Selection of available bed and single-occupant reservation lock.<br>4. Inpatient nurse triage and baseline MAR setup.<br>5. Discharge summary generation and automated bed release. |
| **Outputs (O)** | Allocated bed assignment, inpatient admission record, nursing care plan, discharge summary document. |
| **Customers (C)** | Inpatient, nursing charge staff, housekeeping sanitation team, hospital administration. |

---

### 2.3 Diagnostic Laboratory Workflow

| Dimension | Description |
| :--- | :--- |
| **Suppliers (S)** | Outpatient physicians, inpatient ward doctors, emergency triage physicians. |
| **Inputs (I)** | Laboratory test requisition, clinical indication, priority level (`ROUTINE`, `URGENT`, `STAT`), biological specimen. |
| **Process Steps (P)** | 1. Accessioning of test order and specimen barcode collection.<br>2. Analytical processing on calibrated diagnostic analyzers.<br>3. Quantitative and qualitative analyte result entry with unit reference ranges.<br>4. Automated panic range evaluation and CRITICAL flagging.<br>5. Pathologist verification and electronic release. |
| **Outputs (O)** | Certified diagnostic PDF report, updated EMR lab history, laboratory tariff billing line. |
| **Customers (C)** | Ordering physician, patient, clinical audit board. |
