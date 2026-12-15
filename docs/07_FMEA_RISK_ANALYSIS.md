# MediFlow — Failure Mode and Effects Analysis (FMEA) Report

**Project Title**: MediFlow — Intelligent Hospital Management System  
**Lead Software Architect**: Lakshya Verma  
**Roll Number**: 2410302032  
**Academic Background**: B.Tech Computer Science (AI/ML), Section B  
**Academic Foundation**: BBAT104 — Fundamentals of Total Quality Management (TQM)  
**Assigned Quality Goal**: Q10 — Improve Documentation  
**Document Revision**: 2.0 (Production Architecture)

---

## 1. FMEA Methodology & Mathematical Model

Failure Mode and Effects Analysis (FMEA) is a systematic, proactive technique for identifying potential process failures before they manifest clinically, assessing their risks, and prioritizing preventative engineering safeguards.

### 1.1 The Risk Priority Number (RPN)
Risk Priority Number is computed as the product of three 10-point scale parameters:
$$\text{RPN} = \text{Severity (S)} \times \text{Occurrence (O)} \times \text{Detection (D)}$$

| Dimension | Scale (1–10) | Healthcare Operational Meaning |
| :--- | :--- | :--- |
| **Severity (S)** | 1 (Negligible) $\rightarrow$ 10 (Hazardous / Fatal) | Clinical gravity of the defect if it reaches the patient. |
| **Occurrence (O)**| 1 (Extremely Rare) $\rightarrow$ 10 (Almost Inevitable)| Estimated frequency with which the root cause manifests. |
| **Detection (D)** | 1 (Certain to Catch) $\rightarrow$ 10 (Undetectable) | Probability that current procedural controls detect the defect before clinical impact. |

### 1.2 Action Thresholds
- **High Risk ($\text{RPN} \ge 100$)**: Mandatory automated Poka-Yoke software control required.
- **Medium Risk ($50 \le \text{RPN} < 100$)**: Procedural audit and active monitoring required.
- **Low Risk ($\text{RPN} < 50$)**: Acceptable baseline operational risk.

---

## 2. Hospital Operational FMEA Risk Matrix

| ID | Operational Subsystem | Potential Failure Mode | Potential Clinical Effect | Potential Root Cause | S | O | D | Baseline RPN | Poka-Yoke Countermeasure | Res S | Res O | Res D | Res RPN | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FM-01** | Patient Registration | Duplicate patient profile created | Split medical history, duplicate lab orders, missing allergy alerts | Typo in name or failure to search existing charts | 8 | 6 | 4 | **192** | Automated 10-digit phone normalization + real-time string distance warning banner | 8 | 1 | 2 | **16** | MITIGATED |
| **FM-02** | Clinic Scheduling | Double booking of doctor slot | Excessive patient waiting (>60 min), doctor burnout, clinic crowding | Concurrent bookings submitted without slot locking | 7 | 5 | 4 | **140** | Database-level atomic slot reservation check | 7 | 1 | 1 | **7** | MITIGATED |
| **FM-03** | Inpatient Admissions | Overbooking of ward beds | Emergency patient stranded in triage without inpatient bed | Manual whiteboard bed tracking out of sync | 9 | 4 | 4 | **144** | Real-time digital bed occupancy board with single-occupant constraint | 9 | 1 | 1 | **9** | MITIGATED |
| **FM-04** | Pharmacy Formulary | Dispensing expired pharmaceuticals | Loss of medication potency or adverse chemical toxicity | Expired stock remaining on physical dispensing shelves | 10 | 3 | 4 | **120** | Batch-level expiry tracking with automated block on expired batch dispensation | 10 | 1 | 1 | **10** | MITIGATED |
| **FM-05** | Diagnostic Laboratory | Unflagged panic/critical lab result | Delay in acute emergency intervention (e.g. severe hypokalemia) | Manual result delivery or missed reference range review | 9 | 3 | 4 | **108** | Automated reference range comparison and bold CRITICAL visual alert | 9 | 1 | 1 | **9** | MITIGATED |
| **FM-06** | Clinical Documentation | Retroactive tampering of signed medical notes | Compromised medico-legal integrity, regulatory violation | Insecure database permissions or mutable EMR records | 9 | 2 | 5 | **90** | Cryptographic digital signature + append-only Clinical Amendment records | 9 | 1 | 1 | **9** | MITIGATED |
| **FM-07** | Patient Billing | Billing tariff discrepancy or duplicate charge | Patient financial distress, delayed discharge, insurance dispute | Manual entry of fee codes at discharge | 6 | 5 | 3 | **90** | Automated tariff aggregation from clinical orders + verified PDF receipt | 6 | 1 | 2 | **12** | MITIGATED |

---

## 3. Mathematical Verification of Risk Reduction

By implementing software-based Poka-Yoke controls, MediFlow achieves dramatic risk reduction across critical clinical processes:

$$\text{Cumulative Baseline RPN} = 192 + 140 + 144 + 120 + 108 + 90 + 90 = 884$$
$$\text{Cumulative Residual RPN} = 16 + 7 + 9 + 10 + 9 + 9 + 12 = 72$$
$$\text{Total Systemic Risk Reduction} = \frac{884 - 72}{884} \times 100\% = \mathbf{91.85\%}$$

This mathematical reduction demonstrates the clinical efficacy of embedding Total Quality Management into software architecture.
