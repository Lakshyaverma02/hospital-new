# MediFlow — Total Quality Management (TQM) Framework & Methodology

**Project Title**: MediFlow — Intelligent Hospital Management System  
**Lead Software Architect**: Lakshya Verma  
**Roll Number**: 2410302032  
**Academic Background**: B.Tech Computer Science (AI/ML), Section B  
**Academic Foundation**: BBAT104 — Fundamentals of Total Quality Management (TQM)  
**Assigned Quality Goal**: Q10 — Improve Documentation  
**Document Revision**: 2.0 (Production Architecture)

---

## 1. Academic Foundation & TQM Philosophy

Under the academic curriculum of **BBAT104 — Fundamentals of Total Quality Management**, MediFlow was architected to demonstrate how classical quality engineering principles can transform healthcare software from reactive logging dashboards into proactive, error-proofing operational engines.

Total Quality Management in MediFlow synthesizes the philosophies of four foundational quality theorists:

1. **W. Edwards Deming (Systemic Process Control & PDCA)**: Quality is a function of system design, not worker inspection. MediFlow provides built-in statistical feedback loops and the Plan-Do-Check-Act (PDCA) Kaizen tracker to eliminate operational variation.
2. **Joseph M. Juran (Quality Trilogy & The 80/20 Rule)**: Differentiating the "vital few" defects from the "trivial many". MediFlow automates Pareto analysis to ensure hospital administration focuses resources where they generate the greatest clinical safety impact.
3. **Kaoru Ishikawa (Total Cause-and-Effect Analysis)**: Multi-disciplinary root cause diagnosis. MediFlow's interactive Fishbone diagrams analyze issues across People, Process, Software Code, and Infrastructure.
4. **Shigeo Shingo (Poka-Yoke / Mistake-Proofing)**: Zero quality defects through automated mechanical prevention. MediFlow implements phone sanitization, duplicate patient detection, and appointment slot conflict locks that make operational errors impossible.

```mermaid
graph TD
    TQM_Core[MediFlow TQM Operational Quality Core]
    
    subgraph Six_Quality_Pillars
        P1[1. FMEA Risk Prioritization: RPN = S x O x D]
        P2[2. SIPOC Process Boundary Architecture]
        P3[3. Voice of Customer CTQ Trees + Live Wait Telemetry]
        P4[4. Pareto 80/20 Defect Checksheets]
        P5[5. Ishikawa 4-Branch Cause-and-Effect Analysis]
        P6[6. Deming PDCA Kaizen Improvement Cycles]
    end

    TQM_Core --> P1
    TQM_Core --> P2
    TQM_Core --> P3
    TQM_Core --> P4
    TQM_Core --> P5
    TQM_Core --> P6
```

---

## 2. The Assigned Quality Goal: Q10 — Improve Documentation

In hospital operations, poor documentation is the root cause of over 30% of preventable clinical mistakes (misread dosages, duplicated patient files, uncoordinated handoffs, disputed tariffs).

**Goal Q10 Mandate**: Develop an audit-ready, integrated documentation ecosystem providing immediate context, SOPs, and technical guidance across every operational touchpoint.

MediFlow achieves Goal Q10 through four structural components:
1. **Interactive In-App 9-Role User Manual (`/user-manual`)**: Dedicated, comprehensive operating guides for Super Admin, Hospital Admin, Doctor, Nurse, Receptionist, Pharmacist, Lab Technician, Billing Officer, and Patient.
2. **Context-Sensitive Searchable Help & FAQ Center (`/help`)**: Rapid-resolution clinical troubleshooting and support ticket dispatch.
3. **Academic & System About Page (`/about`)**: Full architectural transparency, attributing project author Lakshya Verma (Roll No: 2410302032).
4. **Exhaustive Technical Markdown Repository (`/docs`)**: 16 authoritative specifications covering architecture, database dictionaries, security, and TQM tools.

---

## 3. The 6 TQM Modules Implemented in MediFlow

| TQM Instrument | Primary Function | Live Operational Metric Connected |
| :--- | :--- | :--- |
| **FMEA** | Prospective failure mode risk quantification ($RPN = S \times O \times D$). | High RPN risk count ($\ge 100$) triggering proactive engineering mitigations. |
| **SIPOC** | High-level process mapping (Suppliers, Inputs, Process, Outputs, Customers). | Outpatient care, inpatient admission, lab testing, and dispensing workflows. |
| **CTQ Trees** | Translating Voice of Customer (VOC) into measurable technical specifications. | Dynamically connected to live OPD consultation waiting time records. |
| **Pareto Analysis** | Isolating the 20% of defect categories generating 80% of hospital friction. | Live defect checksheets across duplicate records, stockouts, and billing disputes. |
| **Ishikawa Fishbone** | Multi-branch root cause discovery across People, Process, Code, Infrastructure. | Root cause analysis of waiting room bottlenecks and medication stockouts. |
| **PDCA Cycles** | Iterative 4-phase continuous improvement (PLAN $\rightarrow$ DO $\rightarrow$ CHECK $\rightarrow$ ACT). | Kaizen project tracking with measurable baseline and target milestones. |
