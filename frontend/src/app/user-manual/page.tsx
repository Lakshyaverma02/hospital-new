"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  UserCheck,
  Shield,
  Stethoscope,
  HeartPulse,
  Calendar,
  Pill,
  FlaskConical,
  CreditCard,
  User,
  ChevronRight,
  Search,
  FileText,
  CheckCircle2,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { UserRole } from "@/types";

export default function UserManualPage() {
  const [selectedRole, setSelectedRole] = useState<UserRole>("DOCTOR");
  const [searchQuery, setSearchQuery] = useState("");

  const roleManuals: Record<
    UserRole,
    {
      title: string;
      icon: any;
      summary: string;
      color: string;
      responsibilities: string[];
      workflows: { title: string; steps: string[] }[];
      pokaYokeRules: string[];
    }
  > = {
    DOCTOR: {
      title: "Medical Doctor / Physician",
      icon: Stethoscope,
      summary: "Clinical consultations, ICD-10 diagnosis, electronic prescribing, test ordering, and EMR signing.",
      color: "text-blue-600 bg-blue-50 dark:bg-blue-950/60",
      responsibilities: [
        "Review assigned outpatient queue and waiting time metrics",
        "Document clinical history, chief complaint, and objective findings",
        "Assign standardized ICD-10 diagnostic codes",
        "Issue electronic prescriptions with automated dosage verification",
        "Requisition laboratory and diagnostic workups",
        "Sign and finalize Electronic Medical Records (EMR)",
      ],
      workflows: [
        {
          title: "Conducting an Outpatient Consultation",
          steps: [
            "Navigate to the Appointments board and locate patients in 'Checked In' status.",
            "Click 'Start Consultation' to transition the patient to 'In Consultation' (this stops the waiting time counter).",
            "Open the EMR consultation form, enter Chief Complaint, History of Present Illness, and physical findings.",
            "Select ICD-10 Diagnosis from the catalog dropdown.",
            "Add prescribed medications with dosage, frequency, and duration.",
            "Click 'Digitally Sign Record'. Note: Once signed, subsequent modifications require append-only Clinical Amendments.",
          ],
        },
        {
          title: "Ordering Diagnostic Laboratory Tests",
          steps: [
            "In the EMR or Laboratory Requisitions page, click 'Place Lab Order'.",
            "Select the patient and target test panel (e.g. CBC, Lipid Profile).",
            "Mark Priority as 'ROUTINE', 'URGENT', or 'STAT'.",
            "Review released results and flag panic values directly from the patient EMR summary.",
          ],
        },
      ],
      pokaYokeRules: [
        "Prescriptions cannot be submitted without dosage, frequency, and duration specifications.",
        "Signed EMR records cannot be mutated or overwritten; modifications must be recorded as append-only Clinical Amendments with explicit justification.",
      ],
    },
    NURSE: {
      title: "Nursing & Inpatient Care Staff",
      icon: HeartPulse,
      summary: "Inpatient bed monitoring, vital signs recording, triage queue management, and nursing notes.",
      color: "text-rose-600 bg-rose-50 dark:bg-rose-950/60",
      responsibilities: [
        "Triage arriving patients and record preliminary vital signs (BP, Pulse, SpO2, Temp)",
        "Monitor bed occupancy and room availability across inpatient wards",
        "Administer doctor-prescribed medications according to the MAR schedule",
        "Assist in patient admission and discharge procedures",
      ],
      workflows: [
        {
          title: "Inpatient Bed Allocation & Admission",
          steps: [
            "Open the Admissions module to view the visual Bed Occupancy Board.",
            "Filter by ward type (ICU, General Ward, Private Suite).",
            "Click 'Admit Patient' on an unoccupied bed (green indicator).",
            "Enter admission diagnosis and primary attending physician.",
            "The system automatically prevents double-occupancy locks.",
          ],
        },
      ],
      pokaYokeRules: [
        "Beds marked 'OCCUPIED' or 'MAINTENANCE' cannot be selected for new admissions.",
        "Vital sign abnormal thresholds trigger automated visual alert banners.",
      ],
    },
    RECEPTIONIST: {
      title: "Front Desk & Receptionist",
      icon: Calendar,
      summary: "Patient registration, Poka-Yoke duplicate checking, appointment scheduling, and queue check-in.",
      color: "text-amber-600 bg-amber-50 dark:bg-amber-950/60",
      responsibilities: [
        "Register newly arriving patients with normalized phone and identity verification",
        "Screen for duplicate records using the automated Poka-Yoke matching engine",
        "Schedule outpatient appointments with double-booking prevention locks",
        "Check-in patients on arrival to initiate waiting time telemetry",
      ],
      workflows: [
        {
          title: "New Patient Registration & Poka-Yoke Verification",
          steps: [
            "Navigate to Patients and click 'Register Patient'.",
            "Input First Name, Last Name, Phone Number, and Date of Birth.",
            "If the phone number or name + DOB matches an existing record, a warning banner appears.",
            "Review candidate duplicate records; if it is the same patient, select existing profile instead of creating duplicates.",
            "If duplicate was accidentally created, use 'Merge Records' to unify medical history under one Master Patient Index.",
          ],
        },
        {
          title: "Scheduling Consultation Appointments",
          steps: [
            "Open Appointments and click 'Book Appointment'.",
            "Select Patient, Department, Doctor, Date, and Time Slot.",
            "If the slot is already booked for that physician, the system rejects the booking with a slot conflict alert.",
            "When patient arrives, click 'Check In' to start the live waiting time clock.",
          ],
        },
      ],
      pokaYokeRules: [
        "Phone numbers are sanitized and stripped of country codes (+91) for uniform 10-digit matching.",
        "Simultaneous bookings for the same doctor and time slot are rejected at the database transaction layer.",
      ],
    },
    PHARMACIST: {
      title: "Pharmacist & Formulary Manager",
      icon: Pill,
      summary: "Medication formulary control, batch expiry tracking, and prescription dispensing verification.",
      color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60",
      responsibilities: [
        "Maintain pharmaceutical inventory and stock reorder levels",
        "Monitor medication batch lots and flag approaching expiry dates",
        "Review physician prescriptions and verify quantities before dispensing",
        "Record batch lot numbers on dispensed items for traceability",
      ],
      workflows: [
        {
          title: "Dispensing Prescribed Medication",
          steps: [
            "Open the Pharmacy module and review pending prescription queues.",
            "Inspect prescribed strength and verify manufacturer batch lot.",
            "Check that the batch has not crossed its expiry date (batches < 30 days are highlighted).",
            "Confirm dispensing to decrement warehouse inventory and generate pharmacy billing tariffs.",
          ],
        },
      ],
      pokaYokeRules: [
        "Expired batches are blocked from dispensing by automated validation.",
        "Formulary items that breach reorder thresholds trigger real-time TQM stock discrepancy alerts.",
      ],
    },
    LAB_STAFF: {
      title: "Laboratory Diagnostic Staff",
      icon: FlaskConical,
      summary: "Sample accessioning, quantitative analyte result entry, reference range flagging, and report release.",
      color: "text-purple-600 bg-purple-50 dark:bg-purple-950/60",
      responsibilities: [
        "Accession test orders and mark sample collection",
        "Process specimens and record numerical analyte results",
        "Flag out-of-range readings (HIGH, LOW, CRITICAL panic values)",
        "Submit completed panels for certified pathologist sign-off",
      ],
      workflows: [
        {
          title: "Processing Diagnostic Requisitions",
          steps: [
            "Open Laboratory Queue and filter by status 'ORDERED'.",
            "When specimen arrives, click 'Mark Sample Collected'.",
            "Click 'Begin Processing' and enter measured analyte values with units and reference ranges.",
            "The system flags values that exceed physiological normal bounds.",
            "Click 'Sign & Release' to publish the official diagnostic report and enable PDF download.",
          ],
        },
      ],
      pokaYokeRules: [
        "Results with 'CRITICAL' flag cannot be released without practitioner confirmation.",
        "Diagnostic reports generate cryptographically tamper-evident PDF documents.",
      ],
    },
    BILLING_STAFF: {
      title: "Billing & Accounts Officer",
      icon: CreditCard,
      summary: "Itemized hospital invoicing, payment gateway reconciliation, tariffs, and PDF receipt generation.",
      color: "text-teal-600 bg-teal-50 dark:bg-teal-950/60",
      responsibilities: [
        "Generate itemized invoices consolidating consultations, lab tests, beds, and pharmacy tariffs",
        "Record payments via Cash, Credit Card, UPI, and Corporate Insurance",
        "Issue authoritative, GST-compliant PDF receipts for patients",
        "Process authorized refunds and financial dispute corrections",
      ],
      workflows: [
        {
          title: "Generating Patient Invoices & Recording Payment",
          steps: [
            "Navigate to Billing and click 'Create Invoice'.",
            "Select Patient and add itemized billing lines (OPD consultation, Lab panel, Inpatient bed days).",
            "Apply approved discounts or insurance co-pay deductions.",
            "Click 'Record Payment', specify payment method (Cash, Card, UPI, Gateway), and record transaction reference.",
            "Click 'Download PDF Receipt' to hand a printed, authenticated invoice to the patient.",
          ],
        },
      ],
      pokaYokeRules: [
        "Invoices cannot be closed as 'PAID' if there is an outstanding balance amount.",
        "Total invoice tariffs automatically validate that item quantities and unit prices sum accurately.",
      ],
    },
    HOSPITAL_ADMIN: {
      title: "Hospital Administrator",
      icon: Shield,
      summary: "Facility configuration, doctor and staff onboarding, department management, and TQM oversight.",
      color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60",
      responsibilities: [
        "Configure hospital profile, tax identifier, address, and departmental wings",
        "Onboard licensed medical practitioners, credentials, and OPD consultation schedules",
        "Manage staff rosters across Morning, Evening, and Night duty shifts",
        "Monitor hospital-wide TQM indicators, waiting times, and Pareto defect logs",
      ],
      workflows: [
        {
          title: "Staff and Department Setup",
          steps: [
            "Open Departments to establish clinical wings (e.g. Cardiology, Neurology).",
            "Navigate to Doctors to onboard licensed physicians, assigning license numbers and OPD room numbers.",
            "Navigate to Staff to establish nursing and administrative shift rosters.",
            "Review the TQM Quality Center to track operational compliance and FMEA risk registers.",
          ],
        },
      ],
      pokaYokeRules: [
        "Physicians cannot be onboarded without unique license numbers.",
        "Tenant isolation strictly limits administrative actions to the user's registered hospital.",
      ],
    },
    SUPER_ADMIN: {
      title: "Platform Super Administrator",
      icon: Sparkles,
      summary: "Multi-tenant hospital provisioning, subscription tiers, platform health, and cross-tenant governance.",
      color: "text-violet-600 bg-violet-50 dark:bg-violet-950/60",
      responsibilities: [
        "Provision new hospital tenants with unique codes and subscription plans",
        "Manage multi-tier subscriptions (Starter, Professional, Enterprise)",
        "Audit platform health, system logs, and non-sensitive operational metrics",
        "Enforce strict tenant data boundaries (no unauthorized access to patient EMRs)",
      ],
      workflows: [
        {
          title: "Provisioning a New Hospital Tenant",
          steps: [
            "Navigate to the Super Admin console.",
            "Click 'Register Hospital', specifying facility name, code (e.g., APEX-001), address, and administrator email.",
            "Assign initial SaaS subscription plan and active seat limits.",
            "A dedicated tenant partition is initialized with default clinical departments and wards.",
          ],
        },
      ],
      pokaYokeRules: [
        "Platform super administrators cannot query patient medical records (EMR isolation enforced by RBAC).",
        "Tenant codes must be globally unique across the MediFlow network.",
      ],
    },
    PATIENT: {
      title: "Patient / Healthcare Consumer",
      icon: User,
      summary: "Self-service portal, consultation appointment scheduling, medical records view, and invoice receipts.",
      color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60",
      responsibilities: [
        "View upcoming consultation appointments and booking confirmations",
        "Access released lab diagnostic reports and doctor visit summaries",
        "Review itemized hospital invoices and payment receipts",
      ],
      workflows: [
        {
          title: "Booking Consultations and Viewing EMRs",
          steps: [
            "Log in to the patient portal using registered mobile number credentials.",
            "Select clinical department and physician to view available consultation slots.",
            "Confirm appointment booking.",
            "Following consultation, view released electronic prescriptions and verified lab diagnostic PDF reports.",
          ],
        },
      ],
      pokaYokeRules: [
        "Patients can only view their own confidential medical records, appointments, and invoices.",
        "Unverified lab results are hidden until certified by the pathologist.",
      ],
    },
  };

  const manual = roleManuals[selectedRole];
  const Icon = manual.icon;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                Documentation Goal Q10
              </span>
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                9 Role Manuals
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <BookOpen className="w-7 h-7 text-indigo-600" />
              MediFlow Interactive Role-Based User Manual
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Standard Operating Procedures (SOPs), step-by-step clinical workflows & Poka-Yoke error-proofing rules
            </p>
          </div>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
          {(Object.keys(roleManuals) as UserRole[]).map((role) => {
            const roleData = roleManuals[role];
            const RoleIcon = roleData.icon;
            const isSelected = selectedRole === role;

            return (
              <button
                key={role}
                onClick={() => setSelectedRole(role)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                  isSelected
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50"
                }`}
              >
                <RoleIcon className="w-4 h-4" />
                <span>{roleData.title.split("/")[0].trim()}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Role Manual Content */}
        <div className="space-y-6">
          {/* Role Summary Banner */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-xl ${manual.color}`}>
                <Icon className="w-8 h-8" />
              </div>
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Role Profile: {selectedRole}
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {manual.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
                  {manual.summary}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Responsibilities Column */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Core Responsibilities
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                {manual.responsibilities.map((resp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>

              {/* Poka-Yoke Rules Box */}
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5 mb-2">
                  <Shield className="w-3.5 h-3.5" /> Poka-Yoke Quality Safeguards
                </h4>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  {manual.pokaYokeRules.map((rule, idx) => (
                    <li key={idx} className="bg-rose-50/50 dark:bg-rose-950/20 p-2.5 rounded-lg border border-rose-100 dark:border-rose-900/40">
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Operational Workflows Column */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-5">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                Standard Operating Procedures (SOP Workflows)
              </h3>

              <div className="space-y-4">
                {manual.workflows.map((wf, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-mono font-bold">
                        {idx + 1}
                      </span>
                      {wf.title}
                    </h4>

                    <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300 pl-7 list-decimal">
                      {wf.steps.map((step, sIdx) => (
                        <li key={sIdx} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
