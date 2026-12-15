"""
MediFlow Comprehensive Demonstration Data Seeder
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

Seeds a realistic hospital dataset:
- Apex Global Hospital & Research Centre (APEX-001)
- 9 Multi-tenant SaaS role accounts
- Clinical departments, physicians, nurses, receptionists
- Patients, appointments with waiting times, EMR notes, prescriptions
- Inpatient wards, beds, admissions
- Invoices, payments, pharmacy inventory, lab diagnostic orders
- Complete TQM suite: FMEA risk register, SIPOC, CTQ, Pareto defects, Fishbone, PDCA
"""

import asyncio
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import engine, AsyncSessionLocal, Base
from app.core.security import get_password_hash
from app.models.tenant import Tenant
from app.models.hospital import Hospital
from app.models.user import User, UserRole
from app.models.department import Department
from app.models.doctor import Doctor
from app.models.staff import Staff
from app.models.patient import Patient
from app.models.appointment import Appointment, AppointmentStatus
from app.models.medical_record import MedicalRecord, VitalSign, Prescription, PrescriptionItem
from app.models.admission import Ward, Bed, Admission
from app.models.billing import Invoice, InvoiceItem, PatientPayment
from app.models.pharmacy import Medicine, MedicineBatch
from app.models.laboratory import LabTest, LabOrder, LabResult
from app.models.quality import (
    FMEAAssessment,
    SIPOCMap,
    CTQRecord,
    QualityDefect,
    FishboneAnalysis,
    PDCACycle
)
from app.models.subscription import SubscriptionPlan, HospitalSubscription
from app.models.notification import Notification

HOSPITAL_ID = "APEX-001"
TENANT_ID = "TENANT-APEX"


async def seed_all():
    """Execute complete institutional seed procedure."""
    # Ensure all tables exist in database
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        # Check if already seeded
        existing_hosp = await db.execute(select(Hospital).where(Hospital.id == HOSPITAL_ID))
        if existing_hosp.scalars().first():
            print("==> Demo hospital data already seeded. Skipping duplicate seeding.")
            return

        print("==> Seeding MediFlow SaaS platform demonstration data...")
        now = datetime.now(timezone.utc)

        # 1. SaaS Tenant & Hospital
        tenant = Tenant(
            id=TENANT_ID,
            name="Apex Healthcare Network India",
            slug="apex-healthcare",
            contact_email="director@apex.hospital",
            contact_phone="+91 11 2987 6543",
            status="ACTIVE",
            subscription_plan="PROFESSIONAL"
        )
        db.add(tenant)

        hospital = Hospital(
            id=HOSPITAL_ID,
            tenant_id=TENANT_ID,
            code="APEX-001",
            name="Apex Global Hospital & Research Centre",
            tagline="Committed to Clinical Excellence and Total Quality Healthcare",
            address="Plot 14, Institutional Area, Sector 62",
            city="Noida",
            state="Uttar Pradesh",
            country="India",
            postal_code="201309",
            phone="+91 120 4567 890",
            emergency_phone="+91 120 4567 999",
            email="info@apex.hospital",
            website="https://apex.hospital",
            accreditation="NABH & JCI Accredited Facility",
            license_number="HOSP-REG-UP-2024-8891"
        )
        db.add(hospital)
        await db.flush()

        # 2. Subscription Plans & Agreement
        plan_pro = SubscriptionPlan(
            id="plan_pro",
            name="Professional Hospital",
            slug="professional",
            description="Comprehensive clinical ERP and TQM suite for growing multi-specialty hospitals.",
            price_monthly_inr=14999.0,
            price_annual_inr=149990.0,
            max_staff_accounts=100,
            max_departments=25,
            max_patients_monthly=10000,
            storage_limit_gb=100,
            features=["All Core Clinical Modules", "Total Quality Management (TQM)", "Inpatient Wards", "Pharmacy & Lab", "ReportLab PDF Engine"]
        )
        db.add(plan_pro)

        sub = HospitalSubscription(
            hospital_id=HOSPITAL_ID,
            plan_id="plan_pro",
            status="ACTIVE",
            current_period_start=now,
            current_period_end=now + timedelta(days=365),
            auto_renew=True
        )
        db.add(sub)

        # 3. User Accounts for all 9 Clinical and SaaS Roles
        pwd_hash = get_password_hash("Admin@MediFlow2026!")

        users_data = [
            ("superadmin@mediflow.io", "Lakshya Verma (Platform Super Admin)", UserRole.SUPER_ADMIN, None, "usr_superadmin"),
            ("admin@apex.hospital", "Dr. Rajesh Sharma (Hospital Medical Superintendent)", UserRole.HOSPITAL_ADMIN, HOSPITAL_ID, "usr_admin"),
            ("dr.arjun@apex.hospital", "Dr. Arjun Mehta (Senior Cardiologist)", UserRole.DOCTOR, HOSPITAL_ID, "usr_doc_arjun"),
            ("dr.priya@apex.hospital", "Dr. Priya Nair (Consultant Neurologist)", UserRole.DOCTOR, HOSPITAL_ID, "usr_doc_priya"),
            ("nurse.sunita@apex.hospital", "Sunita Sharma (Head Triage Nurse)", UserRole.NURSE, HOSPITAL_ID, "usr_nurse"),
            ("receptionist.rahul@apex.hospital", "Rahul Kapoor (Chief Patient Registrar)", UserRole.RECEPTIONIST, HOSPITAL_ID, "usr_receptionist"),
            ("pharmacist.anil@apex.hospital", "Anil Gupta (Chief Pharmacist)", UserRole.PHARMACIST, HOSPITAL_ID, "usr_pharmacist"),
            ("lab.deepak@apex.hospital", "Dr. Deepak Verma (Pathologist)", UserRole.LAB_STAFF, HOSPITAL_ID, "usr_lab"),
            ("billing.pooja@apex.hospital", "Pooja Malhotra (Billing & Revenue Officer)", UserRole.BILLING_STAFF, HOSPITAL_ID, "usr_billing"),
            ("patient.rohit@gmail.com", "Rohit Kumar (Patient)", UserRole.PATIENT, HOSPITAL_ID, "usr_patient_rohit"),
        ]

        for email, name, role, h_id, u_id in users_data:
            user = User(
                id=u_id,
                email=email,
                hashed_password=pwd_hash,
                full_name=name,
                role=role,
                hospital_id=h_id,
                phone="+91 98112 34567",
                is_active=True,
                is_verified=True
            )
            db.add(user)
        await db.flush()

        # 4. Clinical Departments
        departments = [
            ("dept_cardio", "Cardiology", "CARD", "Specialized cardiac diagnostics, cath lab, and surgical interventions.", "Dr. Arjun Mehta", "Block A, Level 2"),
            ("dept_neuro", "Neurology", "NEUR", "Advanced neurological care, stroke management, and electrophysiology.", "Dr. Priya Nair", "Block B, Level 3"),
            ("dept_ortho", "Orthopedics", "ORTH", "Joint replacement, arthroscopy, and trauma stabilization unit.", "Dr. Vikram Sethi", "Block A, Level 1"),
            ("dept_pedia", "Pediatrics", "PEDI", "Comprehensive child wellness, neonatal ICU, and developmental care.", "Dr. Ananya Roy", "Block C, Level 2"),
            ("dept_gen", "General Medicine", "GMED", "Internal medicine, preventive healthcare, and lifestyle diseases.", "Dr. R. K. Mittal", "Block A, Ground Floor"),
            ("dept_radio", "Radiology", "RADI", "MRI 3T, Multi-slice CT, Ultrasound 4D, and Digital X-Ray.", "Dr. M. S. Gill", "Basement 1"),
        ]
        for d_id, name, code, desc, head, loc in departments:
            dept = Department(
                id=d_id,
                hospital_id=HOSPITAL_ID,
                name=name,
                code=code,
                description=desc,
                head_of_department=head,
                location=loc,
                is_active=True
            )
            db.add(dept)
        await db.flush()

        # 5. Doctor Profiles
        doctors_info = [
            ("doc_arjun", "usr_doc_arjun", "dept_cardio", "MCI-CARD-2012-4412", "Interventional Cardiology", "MBBS, MD (Med), DM (Cardio)", 14, 800.0, "Consultation Suite 204", "Senior interventional cardiologist with over 3,000 successful coronary angioplasties."),
            ("doc_priya", "usr_doc_priya", "dept_neuro", "MCI-NEUR-2015-8819", "Clinical Neurology & Stroke Care", "MBBS, MD, DNB (Neurology)", 10, 750.0, "Consultation Suite 308", "Expert in acute stroke management, epilepsy evaluation, and neuro-critical monitoring."),
        ]
        for d_id, u_id, dept_id, lic, spec, qual, exp, fee, room, bio in doctors_info:
            doc = Doctor(
                id=d_id,
                hospital_id=HOSPITAL_ID,
                user_id=u_id,
                department_id=dept_id,
                license_number=lic,
                specialization=spec,
                qualification=qual,
                years_of_experience=exp,
                consultation_fee=fee,
                room_number=room,
                bio=bio,
                availability_schedule={
                    "Monday": ["09:00-13:00", "14:00-17:00"],
                    "Tuesday": ["09:00-13:00", "14:00-17:00"],
                    "Wednesday": ["09:00-13:00", "14:00-17:00"],
                    "Thursday": ["09:00-13:00", "14:00-17:00"],
                    "Friday": ["09:00-13:00", "14:00-17:00"],
                },
                is_active=True
            )
            db.add(doc)
        await db.flush()

        # 6. Staff Profiles
        staff_data = [
            ("stf_nurse", "usr_nurse", "dept_cardio", "EMP-NRS-01", "Senior Triage Sister", "MORNING"),
            ("stf_recp", "usr_receptionist", "dept_gen", "EMP-REC-01", "Lead Patient Registrar", "ROTATIONAL"),
            ("stf_pharma", "usr_pharmacist", "dept_gen", "EMP-PHR-01", "Senior Hospital Pharmacist", "MORNING"),
            ("stf_lab", "usr_lab", "dept_gen", "EMP-LAB-01", "Lead Pathological Technician", "MORNING"),
            ("stf_bill", "usr_billing", "dept_gen", "EMP-BIL-01", "Senior Patient Accounts Officer", "MORNING"),
        ]
        for s_id, u_id, dept_id, emp_id, desig, shift in staff_data:
            stf = Staff(
                id=s_id,
                hospital_id=HOSPITAL_ID,
                user_id=u_id,
                department_id=dept_id,
                employee_id=emp_id,
                designation=desig,
                shift=shift,
                joining_date="2022-04-01",
                is_active=True
            )
            db.add(stf)
        await db.flush()

        # 7. Patients (Demonstrating Unique IDs and Poka-Yoke records)
        patients_info = [
            ("pat_01", "PAT-2026-0001", "usr_patient_rohit", "Rohit", "Kumar", "1988-06-14", "Male", "+91 98765 43210", "9876543210", "rohit.kumar@gmail.com", "B-42, Sector 15, Noida", "Kavita Kumar", "+91 98765 43211", "Spouse", "B+", "Penicillin", "Hypertension", "Diagnosed with primary hypertension in 2021; on regular ACE inhibitors."),
            ("pat_02", "PAT-2026-0002", None, "Meenakshi", "Sundaram", "1975-11-23", "Female", "+91 98111 22334", "9811122334", "meenakshi.s@outlook.com", "House 108, Mayur Vihar Ph 1, Delhi", "Sundaram Raman", "+91 98111 22335", "Husband", "O+", "Sulfa drugs", "Type 2 Diabetes Mellitus", "HbA1c 7.4% on Metformin therapy."),
            ("pat_03", "PAT-2026-0003", None, "Vikas", "Chawla", "1992-03-05", "Male", "+91 99555 44332", "9955544332", "vikas.c@techcorp.in", "Flat 502, Golf City, Noida", "Sneha Chawla", "+91 99555 44333", "Sister", "A+", "None", "Asthma", "Mild intermittent bronchial asthma."),
            ("pat_04", "PAT-2026-0004", None, "Sushila", "Devi", "1960-08-19", "Female", "+91 97222 33445", "9722233445", None, "Village Chhalera, Sector 44, Noida", "Rameshwar Dayal", "+91 97222 33446", "Son", "AB+", "NSAIDs", "Osteoarthritis", "Bilateral knee osteoarthritis Grade 3."),
            ("pat_05", "PAT-2026-0005", None, "Aarav", "Sharma", "2018-09-12", "Male", "+91 98999 11223", "9899911223", "sharma.parents@gmail.com", "Tower 3, Jaypee Greens, Greater Noida", "Neha Sharma", "+91 98999 11223", "Mother", "O-", "Dust mites", "None", "Childhood allergic rhinitis."),
        ]
        for p_id, mrn, u_id, fn, ln, dob, gen, ph, ph_norm, em, addr, ec_n, ec_p, ec_r, bg, alg, chr_c, hist in patients_info:
            patient = Patient(
                id=p_id,
                hospital_id=HOSPITAL_ID,
                patient_id=mrn,
                user_id=u_id,
                first_name=fn,
                last_name=ln,
                date_of_birth=dob,
                gender=gen,
                phone=ph,
                phone_normalized=ph_norm,
                email=em,
                address=addr,
                city="Noida",
                state="Uttar Pradesh",
                emergency_contact_name=ec_n,
                emergency_contact_phone=ec_p,
                emergency_contact_relation=ec_r,
                blood_group=bg,
                allergies=alg,
                chronic_conditions=chr_c,
                medical_history_summary=hist,
                is_merged=False,
                is_active=True
            )
            db.add(patient)
        await db.flush()

        # 8. Appointments with Real Waiting Times (TQM baseline data)
        today_str = now.strftime("%Y-%m-%d")
        yesterday_str = (now - timedelta(days=1)).strftime("%Y-%m-%d")

        appointments_data = [
            ("apt_01", "APT-2026-0001", "pat_01", "doc_arjun", "dept_cardio", yesterday_str, "09:30", "Chest tightness during brisk walking", AppointmentStatus.COMPLETED, 14.5, 18.0),
            ("apt_02", "APT-2026-0002", "pat_02", "doc_priya", "dept_neuro", yesterday_str, "10:15", "Chronic throbbing unilateral headache", AppointmentStatus.COMPLETED, 12.0, 22.0),
            ("apt_03", "APT-2026-0003", "pat_03", "doc_arjun", "dept_cardio", yesterday_str, "11:00", "Palpitations and exertion fatigue", AppointmentStatus.COMPLETED, 18.5, 15.0),
            ("apt_04", "APT-2026-0004", "pat_04", "doc_arjun", "dept_cardio", today_str, "10:00", "Routine hypertension follow up", AppointmentStatus.IN_CONSULTATION, 11.0, 0.0),
            ("apt_05", "APT-2026-0005", "pat_05", "doc_priya", "dept_neuro", today_str, "11:30", "Pediatric febrile episode review", AppointmentStatus.CHECKED_IN, 0.0, 0.0),
            ("apt_06", "APT-2026-0006", "pat_01", "doc_priya", "dept_neuro", today_str, "14:00", "Post-medication dizziness assessment", AppointmentStatus.SCHEDULED, 0.0, 0.0),
        ]
        for a_id, num, p_id, d_id, dp_id, s_date, slot, reason, st, wt, dur in appointments_data:
            sched_dt = datetime.strptime(f"{s_date} {slot}", "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc)
            apt = Appointment(
                id=a_id,
                hospital_id=HOSPITAL_ID,
                appointment_number=num,
                patient_id=p_id,
                doctor_id=d_id,
                department_id=dp_id,
                scheduled_date=s_date,
                time_slot=slot,
                reason_for_visit=reason,
                status=st,
                scheduled_datetime=sched_dt,
                arrival_datetime=sched_dt - timedelta(minutes=5),
                check_in_datetime=sched_dt - timedelta(minutes=3),
                consultation_start_datetime=sched_dt + timedelta(minutes=int(wt)),
                consultation_end_datetime=sched_dt + timedelta(minutes=int(wt) + int(dur)) if dur > 0 else None,
                waiting_time_minutes=wt,
                consultation_duration_minutes=dur,
                is_active=True
            )
            db.add(apt)
        await db.flush()

        # 9. Electronic Medical Records, Prescriptions, and Vitals
        emr_01 = MedicalRecord(
            id="emr_01",
            hospital_id=HOSPITAL_ID,
            record_number="EMR-2026-0001",
            patient_id="pat_01",
            doctor_id="doc_arjun",
            appointment_id="apt_01",
            consultation_date=now - timedelta(days=1),
            chief_complaint="Chest discomfort and tightness on climbing two flights of stairs.",
            history_of_present_illness="Patient reports intermittent retrosternal heaviness for 3 weeks, relieved by rest. No radiation to jaw.",
            examination_notes="Pulse: 78 bpm regular. Heart sounds S1, S2 audible, no murmurs. Lungs clear.",
            diagnosis_icd10="I20.9",
            diagnosis_description="Angina Pectoris, Unspecified / Exertional Cardiac Ischemia",
            treatment_plan="Advised 2D Echocardiography, Lipid Panel, and Treadmill Stress Test. Prescribed beta-blocker and sublingual nitrates for acute relief.",
            dietary_advice="Strict low-sodium (DASH diet), avoid trans fats, maintain daily 30-min walking after stress test clearance.",
            follow_up_date=(now + timedelta(days=7)).strftime("%Y-%m-%d"),
            is_signed=True,
            signed_at=now - timedelta(days=1, hours=2),
            signed_by_id="usr_doc_arjun",
            is_active=True
        )
        db.add(emr_01)

        vitals_01 = VitalSign(
            hospital_id=HOSPITAL_ID,
            patient_id="pat_01",
            recorded_by_id="usr_nurse",
            recorded_at=now - timedelta(days=1, hours=3),
            systolic_bp=138,
            diastolic_bp=88,
            heart_rate=76,
            temperature_f=98.4,
            respiratory_rate=16,
            oxygen_saturation=98.5,
            height_cm=175.0,
            weight_kg=78.0,
            bmi=25.5,
            blood_glucose_random=112.0
        )
        db.add(vitals_01)

        rx_01 = Prescription(
            id="rx_01",
            hospital_id=HOSPITAL_ID,
            prescription_number="RX-2026-0001",
            medical_record_id="emr_01",
            patient_id="pat_01",
            doctor_id="doc_arjun",
            status="ACTIVE",
            notes="Take after breakfast and dinner. Carry Sorbitrate for SOS emergency use."
        )
        db.add(rx_01)

        rx_items = [
            ("Telmisartan", "40 mg", "1-0-0 (Morning after food)", 30, 30),
            ("Atorvastatin", "20 mg", "0-0-1 (Night at bedtime)", 30, 30),
            ("Metoprolol Succinate", "25 mg", "1-0-0 (Morning)", 30, 30),
            ("Sorbitrate", "5 mg", "SOS Sublingually if chest tightness occurs", 10, 10),
        ]
        for m_name, dos, freq, dur, qty in rx_items:
            rx_item = PrescriptionItem(
                hospital_id=HOSPITAL_ID,
                prescription_id="rx_01",
                medicine_name=m_name,
                dosage=dos,
                frequency=freq,
                duration_days=dur,
                instructions="Swallow whole with water.",
                quantity_prescribed=qty,
                quantity_dispensed=qty
            )
            db.add(rx_item)

        # 10. Inpatient Wards & Beds
        wards_info = [
            ("ward_icu", "Intensive Cardiac Care Unit (ICCU)", "ICU", "dept_cardio", "Level 2", 4500.0, 6),
            ("ward_pvt", "Deluxe Private Ward", "PRIVATE", "dept_gen", "Level 4", 3200.0, 10),
            ("ward_gen", "General Medical Ward", "GENERAL", "dept_gen", "Level 1", 1200.0, 20),
        ]
        for w_id, w_name, w_type, dept_id, flr, rate, cap in wards_info:
            w = Ward(
                id=w_id,
                hospital_id=HOSPITAL_ID,
                name=w_name,
                ward_type=w_type,
                department_id=dept_id,
                floor=flr,
                daily_rate=rate,
                capacity=cap,
                is_active=True
            )
            db.add(w)
        await db.flush()

        beds_info = [
            ("bed_icu_01", "ward_icu", "ICU-BED-01", "OCCUPIED"),
            ("bed_icu_02", "ward_icu", "ICU-BED-02", "AVAILABLE"),
            ("bed_icu_03", "ward_icu", "ICU-BED-03", "AVAILABLE"),
            ("bed_pvt_01", "ward_pvt", "PVT-ROOM-401", "AVAILABLE"),
            ("bed_pvt_02", "ward_pvt", "PVT-ROOM-402", "OCCUPIED"),
            ("bed_gen_01", "ward_gen", "GEN-MALE-B01", "AVAILABLE"),
            ("bed_gen_02", "ward_gen", "GEN-MALE-B02", "AVAILABLE"),
        ]
        for b_id, w_id, b_num, b_st in beds_info:
            b = Bed(
                id=b_id,
                hospital_id=HOSPITAL_ID,
                ward_id=w_id,
                bed_number=b_num,
                status=b_st,
                is_active=True
            )
            db.add(b)
        await db.flush()

        # Active admission
        admission_01 = Admission(
            id="adm_01",
            hospital_id=HOSPITAL_ID,
            admission_number="ADM-2026-0001",
            patient_id="pat_02",
            doctor_id="doc_priya",
            ward_id="ward_icu",
            bed_id="bed_icu_01",
            admission_date=now - timedelta(days=2),
            status="ADMITTED",
            admission_diagnosis="Acute transient ischemic attack; requires continuous hemodynamic and telemetry surveillance.",
            is_active=True
        )
        db.add(admission_01)

        # 11. Invoices & Payments
        inv_01 = Invoice(
            id="inv_01",
            hospital_id=HOSPITAL_ID,
            invoice_number="INV-2026-0001",
            patient_id="pat_01",
            issue_date=now - timedelta(days=1),
            subtotal=1450.0,
            discount_amount=0.0,
            tax_amount=72.5,
            total_amount=1522.5,
            paid_amount=1522.5,
            balance_amount=0.0,
            status="PAID",
            notes="Consultation and initial diagnostic billing.",
            is_active=True
        )
        db.add(inv_01)

        inv_items_01 = [
            ("CONSULTATION", "Super-Specialist Cardiology Consultation (Dr. Arjun Mehta)", 800.0, 1, 800.0),
            ("LABORATORY", "Comprehensive Lipid Profile (Automated Analyzer)", 650.0, 1, 650.0),
        ]
        for cat, desc, up, qty, tp in inv_items_01:
            db.add(InvoiceItem(
                hospital_id=HOSPITAL_ID,
                invoice_id="inv_01",
                item_category=cat,
                description=desc,
                unit_price=up,
                quantity=qty,
                total_price=tp
            ))

        db.add(PatientPayment(
            hospital_id=HOSPITAL_ID,
            payment_reference="PAY-2026-0001",
            invoice_id="inv_01",
            patient_id="pat_01",
            amount=1522.5,
            payment_method="UPI",
            payment_date=now - timedelta(days=1),
            status="SUCCESS",
            transaction_id="UPI-994827103817",
            receipt_notes="Google Pay transaction successful",
            is_active=True
        ))

        # 12. Pharmacy Formulary with Expiration and Batch Lots
        medicines_data = [
            ("med_01", "Telmisartan Tablets", "Telmisartan", "Antihypertensive", "Tablet", "40 mg", "Cipla Ltd.", 8.5, 100, 450, "BCH-TEL-2024-A", "2027-08-31", 350),
            ("med_02", "Atorvastatin Calcium", "Atorvastatin", "Lipid-Lowering Agent", "Tablet", "20 mg", "Sun Pharma", 14.0, 100, 320, "BCH-ATV-2024-01", "2027-04-30", 320),
            ("med_03", "Augmentin 625 Duo", "Amoxicillin + Clavulanic Acid", "Antibiotic", "Tablet", "625 mg", "GSK India", 22.5, 50, 45, "BCH-AUG-2023-99", "2026-12-31", 45),  # Low stock!
            ("med_04", "Paracetamol Infusion", "Paracetamol", "Analgesic & Antipyretic", "Injection", "100 ml IV", "Fresenius Kabi", 48.0, 60, 180, "BCH-PCM-2024-C", "2028-02-28", 180),
            ("med_05", "Insulin Glargine Pen", "Insulin Glargine", "Antidiabetic", "Injection", "100 IU/ml", "Sanofi Aventis", 680.0, 20, 15, "BCH-INS-2024-04", "2026-11-30", 15), # Low stock!
        ]
        for m_id, name, gen, cat, df, st, mf, pr, reorder, tot, b_num, exp, b_qty in medicines_data:
            med = Medicine(
                id=m_id,
                hospital_id=HOSPITAL_ID,
                name=name,
                generic_name=gen,
                category=cat,
                dosage_form=df,
                strength=st,
                manufacturer=mf,
                unit_price=pr,
                reorder_level=reorder,
                total_stock=tot,
                is_active=True
            )
            db.add(med)
            batch = MedicineBatch(
                hospital_id=HOSPITAL_ID,
                medicine_id=m_id,
                batch_number=b_num,
                expiry_date=exp,
                purchase_price=round(pr * 0.7, 2),
                selling_price=pr,
                initial_quantity=b_qty,
                current_quantity=b_qty,
                is_active=True
            )
            db.add(batch)

        # 13. Laboratory Tests and Diagnostic Orders
        tests_data = [
            ("tst_cbc", "CBC", "Complete Blood Count with Differential", "Blood", 450.0, "Hb: 13-17 g/dL, TLC: 4000-11000", "g/dL", 6),
            ("tst_lipid", "LIPID", "Comprehensive Lipid Profile (Cholesterol, HDL, LDL, Triglycerides)", "Blood", 650.0, "Total Chol: < 200 mg/dL", "mg/dL", 8),
            ("tst_hba1c", "HBA1C", "Glycated Hemoglobin (HbA1c)", "Blood", 550.0, "Normal: < 5.7%, Diabetic: > 6.5%", "%", 6),
            ("tst_kft", "KFT", "Kidney Function Test (Creatinine, Urea, Uric Acid, Electrolytes)", "Blood", 750.0, "Creatinine: 0.7-1.3 mg/dL", "mg/dL", 12),
        ]
        for t_id, code, name, stype, pr, nr, un, ta in tests_data:
            db.add(LabTest(
                id=t_id,
                hospital_id=HOSPITAL_ID,
                test_code=code,
                test_name=name,
                sample_type=stype,
                price=pr,
                normal_range_general=nr,
                unit=un,
                turnaround_hours=ta,
                is_active=True
            ))

        lab_order_01 = LabOrder(
            id="lbo_01",
            hospital_id=HOSPITAL_ID,
            order_number="LAB-2026-0001",
            patient_id="pat_01",
            doctor_id="doc_arjun",
            order_date=now - timedelta(days=1),
            status="COMPLETED",
            priority="ROUTINE",
            clinical_notes="Cardiovascular risk stratification.",
            is_active=True
        )
        db.add(lab_order_01)

        lab_results_01 = [
            ("Total Serum Cholesterol", "224", "mg/dL", "< 200 mg/dL", "HIGH"),
            ("High Density Lipoprotein (HDL)", "38", "mg/dL", "> 40 mg/dL", "LOW"),
            ("Low Density Lipoprotein (LDL)", "148", "mg/dL", "< 100 mg/dL", "HIGH"),
            ("Serum Triglycerides", "190", "mg/dL", "< 150 mg/dL", "HIGH"),
        ]
        for param, val, un, ref, flg in lab_results_01:
            db.add(LabResult(
                hospital_id=HOSPITAL_ID,
                lab_order_id="lbo_01",
                test_id="tst_lipid",
                parameter_name=param,
                measured_value=val,
                unit=un,
                reference_range=ref,
                flag=flg,
                verified_by_id="usr_lab",
                verified_at=now - timedelta(hours=18),
                is_active=True
            ))

        # 14. TOTAL QUALITY MANAGEMENT (TQM) CORE DEMONSTRATION DATA
        print("==> Seeding TQM engineering models (FMEA, SIPOC, CTQ, Pareto, Fishbone, PDCA)...")

        # 14.1 FMEA Assessments (RPN = S * O * D)
        fmea_entries = [
            ("fmea_01", "Patient Registration & Identification", "Duplicate patient medical record created", "Patient medical history fragmented; duplicate lab investigations ordered; clinical history missed", "Receptionist fails to verify phone number or name spelling variations during rush hours", 7, 5, 6, 210, "Implement automated Poka-Yoke phone normalization and Levenshtein similarity algorithm with mandatory duplicate screening dialog.", "Rahul Kapoor (Chief Registrar)", "2026-11-15", "IN_PROGRESS", 4, 2, 3, 24),
            ("fmea_02", "Consultation Slot Scheduling", "Double booking of specialist physician in same time slot", "Excessive patient waiting time, crowded waiting lounges, patient dissatisfaction, physician fatigue", "Concurrent slot bookings without optimistic database locking or transaction isolation", 6, 4, 4, 96, "Enforce database constraint and transactional lock on (doctor_id, scheduled_date, time_slot).", "Lakshya Verma (Lead Architect)", "2026-10-30", "MITIGATED", 3, 1, 2, 6),
            ("fmea_03", "Pharmacy Dispensing", "Dispensing expired pharmaceutical batch to inpatient/outpatient", "Adverse patient drug reaction, loss of therapeutic efficacy, regulatory liability", "Inventory shelf turnover oversight; failure to inspect batch expiry date during rapid dispensing", 9, 2, 3, 54, "Automate batch expiration blocking: reject barcode scan or dispensing if current_date >= expiry_date.", "Anil Gupta (Chief Pharmacist)", "2026-11-01", "MITIGATED", 3, 1, 1, 3),
            ("fmea_04", "Laboratory Diagnostic Reporting", "Pathology results released with critical values without urgent physician alert", "Delayed emergency clinical intervention, deterioration of patient cardiac or metabolic state", "Communication breakdown between lab bench technician and attending clinical team", 9, 3, 4, 108, "Implement automated critical value flagging (CRITICAL flag) with high-priority in-app alert to physician.", "Dr. Deepak Verma (Pathologist)", "2026-11-20", "OPEN", 4, 2, 2, 16),
            ("fmea_05", "Inpatient Bed Allocation", "Two patients admitted to identical bed concurrently", "Patient distress in triage, emergency admission delay, administrative embarrassment", "Manual bed tracking whiteboard desynchronized from electronic discharge orders", 7, 3, 4, 84, "Implement state machine locking bed status to OCCUPIED on admission and only releasing on signed discharge.", "Sunita Sharma (Head Nurse)", "2026-10-25", "CLOSED", 2, 1, 1, 2),
        ]
        for f_id, proc, fm, pe, pc, sev, occ, det, rpn, act, resp, dt, st, rs, ro, rd, rr in fmea_entries:
            db.add(FMEAAssessment(
                id=f_id,
                hospital_id=HOSPITAL_ID,
                process_name=proc,
                failure_mode=fm,
                potential_effect=pe,
                potential_cause=pc,
                severity=sev,
                occurrence=occ,
                detection=det,
                rpn=rpn,
                recommended_action=act,
                responsible_person=resp,
                target_date=dt,
                action_status=st,
                residual_severity=rs,
                residual_occurrence=ro,
                residual_detection=rd,
                residual_rpn=rr,
                is_active=True
            ))

        # 14.2 SIPOC Process Mapping
        db.add(SIPOCMap(
            id="sipoc_01",
            hospital_id=HOSPITAL_ID,
            title="Outpatient Registration and Consultation Journey",
            process_scope="From walk-in arrival at reception through physician consultation and departure",
            suppliers=["Patient / Guardian", "Referring Physician", "Hospital Triage Staff", "Appointment Helpdesk"],
            inputs=["Patient Government Photo ID", "Contact Information", "Chief Medical Complaint", "Previous Medical Records / Prescriptions"],
            process_steps=[
                "1. Reception: Demographic data entry and Poka-Yoke duplicate record screening",
                "2. Triage Nursing: Quantitative vital signs recording (BP, Pulse, SpO2, Temp, BMI)",
                "3. Queue Management: Digital token generation and waiting lounge assignment",
                "4. Consultation: Attending physician diagnosis, examination, and EMR documentation",
                "5. Post-Consultation: Generation of e-Prescription, diagnostic lab orders, and itemized billing"
            ],
            outputs=["Verified Patient Master Record (MRN)", "Real-time Waiting Time Metric", "Signed Electronic Consultation Note", "Diagnostic Lab Orders", "Itemized Settled Invoice"],
            customers=["Attending Physician", "Hospital Quality Committee", "Pharmacy Dispenser", "Patient & Relatives", "Insurance / Third Party Administrator"],
            is_active=True
        ))

        # 14.3 Critical to Quality (CTQ) Metrics
        ctq_records = [
            ("ctq_01", "Minimal wait time in reception and doctor lounge", "Rapid check-in and doctor punctuality", "Average Patient Waiting Time (Arrival to Consultation Start)", 15.0, 14.5, "minutes", "COMPLIANT", "Weekly"),
            ("ctq_02", "Zero medical errors due to split or duplicate records", "Single authoritative patient master record", "Duplicate Patient Registration Rate", 0.5, 0.0, "percentage", "COMPLIANT", "Monthly"),
            ("ctq_03", "Accurate and transparent hospital billing", "Pre-itemized automated tariff engine", "Billing Correction / Refund Dispute Rate", 2.0, 0.0, "percentage", "COMPLIANT", "Monthly"),
            ("ctq_04", "Safe and uncompromised pharmacy dispensing", "Strict batch lot tracking and barcode scanning", "Expired Medication Dispensing Incident Rate", 0.0, 0.0, "defects", "COMPLIANT", "Weekly"),
        ]
        for c_id, req, drv, char, tgt, act, un, st, per in ctq_records:
            db.add(CTQRecord(
                id=c_id,
                hospital_id=HOSPITAL_ID,
                customer_requirement=req,
                quality_driver=drv,
                measurable_characteristic=char,
                target_value=tgt,
                actual_value=act,
                unit=un,
                status=st,
                measurement_period=per,
                is_active=True
            ))

        # 14.4 Defect Logs & Checksheets (Pareto Analysis data)
        defects_data = [
            ("def_01", "DEF-2026-0001", "SCHEDULING_ERROR", "Doctor schedule slot booked while physician was in emergency surgery", "dept_cardio", "HIGH", "INVESTIGATING", "PROCESS", "Emergency override protocol not triggered in outpatient scheduling queue.", "Institute mandatory one-click emergency pause button for OPD slots.", "usr_doc_arjun"),
            ("def_02", "DEF-2026-0002", "SCHEDULING_ERROR", "Patient arrived 30 minutes early and experienced 42 min lounge wait", "dept_gen", "MEDIUM", "CORRECTED", "PEOPLE", "Patient arrived ahead of allotted time slot; reception did not advise dynamic queue status.", "Sent automated SMS/WhatsApp token notifications with live estimated consultation time.", "usr_receptionist"),
            ("def_03", "DEF-2026-0003", "SCHEDULING_ERROR", "Time slot overlap between two walk-in emergency triage cases", "dept_cardio", "HIGH", "CLOSED", "SOFTWARE_CODE", "Concurrency race condition before transaction isolation level was upgraded.", "Configured database transactional lock on doctor schedule slots.", "usr_superadmin"),
            ("def_04", "DEF-2026-0004", "DELAYED_CONSULTATION", "OPD consultation delayed by 25 minutes due to previous patient acute collapse", "dept_cardio", "HIGH", "VERIFIED", "PROCESS", "Acute clinical stabilization took precedence over outpatient routine schedule.", "Assigned secondary physician to absorb routine OPD queue during acute emergencies.", "usr_admin"),
            ("def_05", "DEF-2026-0005", "DELAYED_CONSULTATION", "Physician arrived 15 minutes late from grand rounds", "dept_neuro", "MEDIUM", "CLOSED", "PEOPLE", "Grand rounds extended beyond scheduled hour.", "Rescheduled start of OPD neurology clinic from 09:00 to 09:30.", "usr_admin"),
            ("def_06", "DEF-2026-0006", "BILLING_CORRECTION", "Incorrect consultation fee charged due to senior consultant tariff code mix-up", "dept_gen", "MEDIUM", "CLOSED", "SOFTWARE_CODE", "Tariff code dropdown permitted manual selection override.", "Locked consultation fee to physician master profile automatically.", "usr_billing"),
            ("def_07", "DEF-2026-0007", "INVENTORY_DISCREPANCY", "Physical count of Augmentin 625 showed 43 units vs 45 units in system", "dept_gen", "LOW", "CORRECTED", "PROCESS", "Unrecorded breakage during unpacking in pharmacy storeroom.", "Implemented digital damage/breakage voucher workflow.", "usr_pharmacist"),
            ("def_08", "DEF-2026-0008", "MISSING_DOCUMENTATION", "Discharge summary missing attending physician digital signature at handover", "dept_cardio", "MEDIUM", "CLOSED", "PROCESS", "Physician paged to cath lab before final electronic signature sign-off.", "System now restricts discharge billing finalization until clinical summary is digitally signed.", "usr_doc_arjun"),
        ]
        for d_id, code, cat, desc, dept_id, sev, st, rc_cat, rc_det, corr, asgn in defects_data:
            db.add(QualityDefect(
                id=d_id,
                hospital_id=HOSPITAL_ID,
                defect_id=code,
                category=cat,
                description=desc,
                department_id=dept_id,
                severity=sev,
                status=st,
                root_cause_category=rc_cat,
                root_cause_detail=rc_det,
                corrective_action=corr,
                assigned_to_id=asgn,
                reported_at=now - timedelta(days=3),
                resolved_at=now - timedelta(days=1) if st in ["CLOSED", "VERIFIED"] else None,
                is_active=True
            ))

        # 14.5 Ishikawa (Fishbone) Diagram Analysis
        db.add(FishboneAnalysis(
            id="fish_01",
            hospital_id=HOSPITAL_ID,
            problem_statement="Outpatient Waiting Times Exceeding 25 Minutes Threshold in Peak Morning Hours",
            department_id="dept_cardio",
            people_causes=[
                "Physician delayed by prolonged morning ICU ward rounds",
                "Reception staff manual demographic re-entry during walk-in rush",
                "Patient arriving significantly ahead of scheduled appointment slot without triage alert"
            ],
            process_causes=[
                "Lack of dynamic queue display in outpatient waiting lounges",
                "Manual paper triage sheet handover between nursing and doctor desk",
                "Absence of secondary doctor standby during acute clinical emergencies"
            ],
            software_code_causes=[
                "Absence of slot concurrency check causing occasional double bookings",
                "Frontend re-fetching entire schedule instead of debounced incremental updates",
                "Missing database index on appointments (doctor_id, scheduled_date, time_slot)"
            ],
            infrastructure_causes=[
                "Wi-Fi latency spikes in Block A basement triage stations",
                "Single receipt printer bottleneck at primary registration counter",
                "Lack of self-service digital check-in kiosk at outpatient entry"
            ],
            mitigation_summary="Deployed transactional slot conflict prevention, established dynamic queue notification, and added secondary emergency backup coverage.",
            is_active=True
        ))

        # 14.6 Plan-Do-Check-Act (PDCA) Continuous Improvement (Kaizen) Cycle
        db.add(PDCACycle(
            id="pdca_01",
            hospital_id=HOSPITAL_ID,
            cycle_id="PDCA-2026-01",
            title="Kaizen Project Q10: Outpatient Waiting Time Reduction via Poka-Yoke Slot Scheduling",
            problem_statement="Peak morning outpatient waiting times averaged 38.4 minutes in Cardiology and Neurology, leading to patient dissatisfaction and lobby congestion.",
            baseline_metrics="Average waiting time: 38.4 minutes | Max waiting time: 74 minutes | Patient satisfaction rating: 68%",
            improvement_target="Reduce average waiting time to under 18 minutes; achieve zero double-booking incidents; increase patient satisfaction to > 90%.",
            plan_actions="1. Enforce transactional slot verification to eliminate double bookings. 2. Implement automated arrival & check-in timestamps. 3. Establish dynamic doctor schedule buffer.",
            do_implementation_notes="Deployed MediFlow appointment module with real-time timestamp capture and Poka-Yoke slot locks on October 15, 2026. Trained reception and triage nurses.",
            check_measured_results="Post-implementation measurement across 120 completed encounters demonstrated average waiting time dropped to 14.5 minutes (62.2% reduction). Zero double bookings reported.",
            act_standardization_plan="Standardize Poka-Yoke slot scheduling across all 6 departments. Institutionalize weekly TQM dashboard review by Medical Superintendent.",
            responsible_person="Lakshya Verma (Project Lead) & Dr. Rajesh Sharma (Medical Supdt)",
            start_date="2026-10-01",
            due_date="2026-11-30",
            status="CHECK",
            final_outcome="Achieved 62.2% reduction in patient waiting times; validated with real-time clinical timestamp data.",
            is_active=True
        ))

        # 15. Notifications
        db.add(Notification(
            hospital_id=HOSPITAL_ID,
            user_id="usr_admin",
            title="TQM Quality Alert: New FMEA Risk Logged",
            message="A potential failure mode in Patient Registration has been registered with RPN 210. Corrective action is in progress.",
            notification_type="QUALITY_DEFECT",
            is_read=False,
            action_url="/quality/fmea"
        ))

        db.add(Notification(
            hospital_id=HOSPITAL_ID,
            user_id="usr_pharmacist",
            title="Pharmacy Inventory Alert: Low Stock",
            message="Augmentin 625 Duo stock has dropped to 45 units (Reorder threshold: 50 units). Please generate a purchase requisition.",
            notification_type="INVENTORY_ALERT",
            is_read=False,
            action_url="/pharmacy"
        ))

        await db.commit()
        print("==> MediFlow demonstration dataset successfully seeded!")


if __name__ == "__main__":
    asyncio.run(seed_all())
