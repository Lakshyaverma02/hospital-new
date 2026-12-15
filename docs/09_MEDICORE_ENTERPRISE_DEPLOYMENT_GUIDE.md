# MediCore HMS — Enterprise Production Deployment & Runbook

**System Name:** MediCore HMS — Enterprise Hospital Management Platform  
**Design Inspiration:** Max Healthcare (India)  
**Technology Stack:** Next.js 14 App Router, TypeScript, Tailwind CSS, Prisma ORM, PostgreSQL / SQLite, Node.js Route Handlers, Recharts  

---

## 1. Quick Start Guide (Local Execution)

### Step 1: Navigate to Frontend Application
```bash
cd "frontend"
```

### Step 2: Environment Configuration
Verify that `.env` contains:
```env
DATABASE_URL="file:./medicore.db"
NEXT_PUBLIC_APP_NAME="MediCore HMS"
NEXT_PUBLIC_API_URL="/api"
NEXT_PUBLIC_VERSION="2.0.0"
SECRET_KEY="medicore-super-secure-jwt-secret-key-2026-enterprise"
RAZORPAY_KEY_ID="rzp_test_medicore2026"
RAZORPAY_KEY_SECRET="rzp_secret_medicore2026"
```

### Step 3: Database Synchronization & Demonstration Seed
```bash
npx prisma db push
node prisma/seed.js
```

### Step 4: Run Automated Enterprise Test Suite
```bash
node scripts/test-runner.js
```

### Step 5: Start Production Server or Development Server
```bash
# Start local server on port 3000
pnpm.cmd run dev
# Or build optimized production bundle:
pnpm.cmd run build
pnpm.cmd run start
```

Visit in browser: **http://localhost:3000**

---

## 2. Test User Accounts & Demo Credentials

| Role | Email | Password | Dedicated Dashboard Route | Description |
|---|---|---|---|---|
| **Super Admin** | `superadmin@medicore.io` | `Password@123` | `/dashboard/super-admin` | Multi-Tenant Hospital SaaS Network & Plans |
| **Hospital Admin** | `admin@maxhealthcare.in` | `Password@123` | `/dashboard/admin` | Chief Operating Officer / Executive Overview |
| **Doctor (Cardiology)** | `dr.balbir@maxhealthcare.in` | `Password@123` | `/dashboard/doctor` | Dr. Balbir Singh (Cardiac Sciences Chairman) |
| **Doctor (Interventional)** | `dr.verma@maxhealthcare.in` | `Password@123` | `/dashboard/doctor` | Dr. Lakshya Verma (Cardiology Lead) |
| **Head Nurse** | `nurse.anita@maxhealthcare.in` | `Password@123` | `/dashboard/nurse` | Sister Anita D'Souza (Ward & Bed Matrix) |
| **Receptionist** | `reception@maxhealthcare.in` | `Password@123` | `/dashboard/reception` | Front Desk, UHID Check-in & Walk-ins |
| **Patient** | `patient.rahul@gmail.com` | `Password@123` | `/dashboard/patient` | Rahul Mehra (UHID: MC-DEL-2026-0001) |
| **Pharmacist** | `pharmacy@maxhealthcare.in` | `Password@123` | `/dashboard/pharmacy` | Suresh Menon (Formulary & Dispensary) |
| **Lab Pathologist** | `lab@maxhealthcare.in` | `Password@123` | `/dashboard/laboratory` | Dr. Sunita Rao (Diagnostics & LIMS) |
| **Billing Officer** | `billing@maxhealthcare.in` | `Password@123` | `/dashboard/billing` | Gaurav Aggarwal (Invoices & Indian GST) |
| **HR Manager** | `hr@maxhealthcare.in` | `Password@123` | `/dashboard/hr` | Meenakshi Sundaram (Human Capital) |

*Tip: You can log into any of these roles with a single click using the **1-Click Live Persona Switcher** on the `/login` page.*

---

## 3. Production Deployment Architecture (Vercel + Managed PostgreSQL)

### Database Transition (PostgreSQL)
In `frontend/prisma/schema.prisma`, update the datasource:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```
Set environment variable:
```env
DATABASE_URL="postgresql://user:password@neon.tech/medicore_db?sslmode=require"
```
Run database migrations:
```bash
npx prisma migrate deploy
node prisma/seed.js
```

### Vercel Deployment
Deploying with Vercel CLI:
```bash
vercel --prod
```
Ensure environment variables (`DATABASE_URL`, `SECRET_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) are configured in the Vercel Project Settings.

