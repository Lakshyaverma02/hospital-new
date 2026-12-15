# MediCore HMS — Enterprise Hospital Management Platform

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-5.22-teal?style=flat&logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-sky?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Enterprise_Tests-22%2F22_PASS-success?style=flat)]()

**Inspiration:** Max Healthcare (https://www.maxhealthcare.in/)  
**Platform Architecture:** Full-stack Multi-Tenant Hospital SaaS  
**Target Market:** Hospitals, multispecialty hospitals, clinics, diagnostic centers, and healthcare networks in India.

---

## 1. Executive Summary

**MediCore HMS** is a commercial-grade, multi-tenant Hospital Management SaaS platform that bridges a patient-facing public hospital website inspired by **Max Healthcare** with an enterprise healthcare operations ERP. 

Every single workflow operates on a normalized database with transactional concurrency controls, strict multi-tenant isolation, real-time doctor availability checking, duplicate patient detection, electronic medical records (EMR), electronic prescriptions, inpatient bed matrix management, pharmacy formulary tracking, diagnostic laboratory information management (LIMS), Indian GST healthcare billing, and an emergency trauma department triage system.

---

## 2. Key Capabilities & System Features

### Application A: Public Hospital Website (Max Healthcare Experience)
- **Top Announcement Bar:** 24x7 Emergency Trauma Hotline (`1066` / `+91-11-2651-5050`), Ambulance dispatch, and NABH/JCI accreditation badges.
- **Brand Header & Navigation:** Home, About Us, Our Doctors, Specialties, Hospitals, Health Packages, Book Appointment, and Patient Portal.
- **Large Hospital Hero Section:** High-impact healthcare typography, direct CTA buttons, trust badges (3,500+ Beds, 5,000+ Clinicians, 99.4% Patient Satisfaction), and an interactive Quick Appointment Booking widget.
- **Find a Doctor Directory (`/doctors` & `/doctors/[id]`):** Search by doctor name, filter by clinical specialty, hospital branch, and consultation fee range. View doctor NMC/DMC registration numbers, qualifications, biography, languages, weekly OPD timetables, and direct slot booking.
- **Centers of Clinical Excellence (`/specialties`):** Cardiology, Oncology, Orthopaedics, Neurosciences, Gastroenterology, Nephrology, Paediatrics, and Gynaecology.
- **Regional Hospital Network (`/hospitals` & `/hospitals/[id]`):** Max Super Speciality Saket, Max Smart Saket, Max Patparganj, Max Mohali, Max Dehradun.
- **Curated Preventive Health Packages (`/health-packages`):** Master Health Checkup (64 parameters), Executive Cardiac Wellness (48 parameters), Senior Citizen Comprehensive (58 parameters), and Women's Wellness Screening.
- **10-Step Online Appointment Booking (`/book-appointment`):**
  1. Select hospital branch
  2. Select medical department
  3. Select doctor
  4. Select appointment date
  5. Select available time slot (09:00 AM - 04:30 PM)
  6. Enter or confirm patient details (UHID lookup or new patient registration)
  7. Review appointment information
  8. Payment selection (Pay at Hospital or Razorpay/UPI simulation)
  9. Transactional confirmation with database double-booking locks (`@@unique([doctorId, appointmentDate, timeSlot])`)
  10. Printable appointment confirmation pass with barcode simulation and patient instructions.
- **AI Hospital Assistant (24/7 Floating Widget):** Natural language navigation bot that guides patients, answers hospital FAQs, and escalates acute symptoms to emergency hotline `1066`.

---

### Application B: Enterprise Hospital Administration SaaS Platform (10 Personas)

1. **SaaS Super Admin (`/dashboard/super-admin`):**
   - Multi-tenant cloud control center, hospital organization provisioning, subscription tiers (Enterprise, Professional), and cross-tenant security isolation.
2. **Hospital Administrator (`/dashboard/admin`):**
   - Operational executive dashboard with real database Recharts (Revenue trends, bed occupancy distribution, department utilization), live KPIs (admissions, OPD visits, revenue).
3. **Doctor Workspace & EMR (`/dashboard/doctor`):**
   - Today's appointment queue, patient vital signs check, chief complaints, ICD-10 diagnosis, electronic prescription builder (Rx items), and clinical note finalization.
4. **Patient Portal (`/dashboard/patient`):**
   - Personal health profile, appointment history, downloadable digital prescriptions, published diagnostic lab reports, invoices, and online bill payments.
5. **Reception & Front Desk (`/dashboard/reception`):**
   - Walk-in patient registration with UHID generation (`MC-DEL-2026-XXXX`), duplicate patient detection (by phone/Aadhaar), queue management, check-in, and visit pass printing.
6. **Inpatient Nursing & Bed Matrix (`/dashboard/nurse`):**
   - 8 Specialized Wards (Surgical ICU, CCU, Deluxe Private, Semi-Private, General Male/Female, Emergency Bay, Isolation).
   - Real-time bed status updates (Available, Occupied, Cleaning, Maintenance) and patient bed allocation.
7. **Pharmacy Management (`/dashboard/pharmacy`):**
   - Drug formulary catalog, batch tracking, expiry date tracking, low-stock threshold alerts, dispensing counter, and automatic pharmacy invoice generation.
8. **Diagnostic Laboratory LIMS (`/dashboard/laboratory`):**
   - Diagnostic test worklist (CBC, LFT, KFT, Lipid Profile, Chest X-Ray, ECG, CT-Scan), barcode sample collection, result entry, pathologist review, and publication.
9. **Billing & Accounts (`/dashboard/billing`):**
   - Outpatient, inpatient, lab, and pharmacy itemized billing, Indian GST healthcare rules (0% healthcare exemption), payment collection, and tax invoices.
10. **Human Resources & Staff Roster (`/dashboard/hr`):**
    - Personnel roster, employee codes, clinical & administrative designations, department allocations, and monthly payroll calculation.
11. **Emergency Trauma Department (`/dashboard/emergency`):**
    - Code Red readiness, 3-tier triage hierarchy (Red: Immediate, Yellow: Urgent, Green: Non-Urgent), attending doctor and trauma bay assignments.

---

## 3. Technology Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, Recharts
- **Backend APIs:** Next.js Route Handlers (`/api/...`), Server-Side Input Validation, RESTful Architecture
- **Database & Persistence:** SQLite (local development) / PostgreSQL (production), Prisma ORM 5.22
- **Authentication:** Role-Based Access Control (RBAC) with 10 distinct healthcare roles, bcrypt password hashing, session tokens, audit logging
- **Payments:** Razorpay payment simulation and front-desk receipt settlement

---

## 4. Quick Start & Execution

### 1. Install & Initialize
```bash
cd frontend
pnpm.cmd install
```

### 2. Configure Database & Seed Realistic Data
```bash
npx.cmd prisma db push
node prisma/seed.js
```
*Seeds 2 hospital organizations, 4 branches, 20 NMC-accredited doctors, 100 Indian patients, 50 appointments, hospital wards, beds, medicines, lab tests, and invoices.*

### 3. Run Automated Enterprise Test Suite
```bash
node scripts/test-runner.js
```
*Executes 22 automated integration tests verifying database integrity, multi-tenancy, bcrypt authentication, double-booking locks, bed state machines, pharmacy stock tracking, LIMS approvals, GST rules, and emergency triage.*

### 4. Start Local Development Server
```bash
pnpm.cmd run dev
```
Open **http://localhost:3000** in your browser.

---

## 5. Demo Test Credentials (1-Click Switcher on `/login`)

| Persona | Email | Password | Dedicated Route |
|---|---|---|---|
| **Super Admin** | `superadmin@medicore.io` | `Password@123` | `/dashboard/super-admin` |
| **Hospital Admin** | `admin@maxhealthcare.in` | `Password@123` | `/dashboard/admin` |
| **Doctor (Cardiology)** | `dr.balbir@maxhealthcare.in` | `Password@123` | `/dashboard/doctor` |
| **Head Nurse** | `nurse.anita@maxhealthcare.in` | `Password@123` | `/dashboard/nurse` |
| **Receptionist** | `reception@maxhealthcare.in` | `Password@123` | `/dashboard/reception` |
| **Patient** | `patient.rahul@gmail.com` | `Password@123` | `/dashboard/patient` |
| **Pharmacist** | `pharmacy@maxhealthcare.in` | `Password@123` | `/dashboard/pharmacy` |
| **Lab Technician** | `lab@maxhealthcare.in` | `Password@123` | `/dashboard/laboratory` |
| **Billing Officer** | `billing@maxhealthcare.in` | `Password@123` | `/dashboard/billing` |
| **HR Manager** | `hr@maxhealthcare.in` | `Password@123` | `/dashboard/hr` |

---

## 6. Project Structure

```
hospital-new/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                    # Max Healthcare-inspired Homepage
│   │   │   ├── doctors/                    # Doctor Directory & Individual Profiles (/doctors/[id])
│   │   │   ├── specialties/                # Centers of Clinical Excellence (/specialties/[slug])
│   │   │   ├── hospitals/                  # Regional Hospital Network (/hospitals/[id])
│   │   │   ├── health-packages/            # Curated Preventive Health Checkups
│   │   │   ├── book-appointment/           # 10-Step Online Appointment Booking Workflow
│   │   │   ├── contact/                    # 24/7 Emergency Helplines & Enquiry Desk
│   │   │   ├── login/                      # Unified RBAC Sign-in + 1-Click Role Switcher
│   │   │   ├── register/                   # Patient Registration & UHID Generator
│   │   │   ├── forgot-password/            # Account Recovery
│   │   │   ├── dashboard/                  # Role-Specific Enterprise Dashboards:
│   │   │   │   ├── admin/                  # Hospital Administrator Operations
│   │   │   │   ├── doctor/                 # Clinician Workspace & EMR
│   │   │   │   ├── patient/                # Patient Portal & Records
│   │   │   │   ├── reception/              # Reception Desk & Duplicate Check
│   │   │   │   ├── nurse/                  # Wards & Bed Occupancy Matrix
│   │   │   │   ├── pharmacy/               # Drug Formulary & Dispensing
│   │   │   │   ├── laboratory/             # LIMS Diagnostics & Barcodes
│   │   │   │   ├── billing/                # Revenue & Tax Invoices
│   │   │   │   ├── hr/                     # Personnel Roster & CTC
│   │   │   │   ├── emergency/              # Trauma Triage & Resuscitation
│   │   │   │   └── super-admin/            # Multi-Tenant SaaS Network
│   │   │   └── api/                        # Next.js Route Handlers (All 18 Endpoint Groups)
│   │   ├── components/
│   │   │   ├── public/                     # PublicNavbar, PublicFooter, AIChatWidget
│   │   │   └── Layout/                     # AppShell, Header, Sidebar
│   │   └── lib/                            # Prisma client, API client, utilities
│   ├── prisma/
│   │   ├── schema.prisma                   # Normalized Multi-Tenant Schema (14 Modules)
│   │   ├── seed.js                         # Rich Synthetic Indian Healthcare Dataset
│   │   └── medicore.db                     # Persistent SQLite Database
│   ├── scripts/
│   │   └── test-runner.js                  # Automated Enterprise Integration Test Suite
│   └── package.json
├── docs/                                   # Architectural, API, and Deployment Specifications
├── DEVELOPMENT_PROGRESS.md                 # Complete Execution Log & Milestones
└── README.md
```

---

## 7. License & Compliance
This software platform is engineered for commercial hospital operations and institutional healthcare administration. It complies with Indian healthcare regulations, Digital Personal Data Protection principles, and ABDM/ABHA electronic medical record standards.

