"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  ShieldCheck,
  Award,
  Layers,
  Code2,
  Database,
  Cpu,
  Workflow,
  CheckCircle2,
  ExternalLink,
  BookOpen,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";

export default function AboutPage() {
  return (
    <AppShell>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Academic Banner */}
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl">
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
              <GraduationCap className="w-4 h-4" /> Academic Engineering Capstone Project
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              MediFlow — Intelligent Hospital Management System
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              A production-grade, multi-tenant healthcare SaaS and enterprise operations platform engineered with rigorous Total Quality Management (TQM) principles, automated clinical error-proofing, and audit-ready documentation governance.
            </p>

            {/* Author Credentials */}
            <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-400 block">Project Author</span>
                <span className="font-bold text-white text-sm font-sans">Lakshya Verma</span>
              </div>
              <div>
                <span className="text-slate-400 block">Roll Number</span>
                <span className="font-bold text-teal-400 text-sm">2410302032</span>
              </div>
              <div>
                <span className="text-slate-400 block">Academic Program</span>
                <span className="font-bold text-white text-sm font-sans">B.Tech CSE (AI/ML) Sec B</span>
              </div>
              <div>
                <span className="text-slate-400 block">Assigned Goal</span>
                <span className="font-bold text-indigo-400 text-sm">Q10 — Improve Documentation</span>
              </div>
            </div>
          </div>
        </div>

        {/* TQM Foundation & Quality Goal Q10 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  BBAT104 Total Quality Management
                </h3>
                <p className="text-xs text-slate-500">Course Foundation & Academic Framework</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              MediFlow translates classical quality engineering concepts (Deming, Juran, Ishikawa, Shingo) into modern cloud software architecture. Every hospital workflow incorporates statistical process control, error-proofing (Poka-Yoke), and continuous Kaizen improvement mechanisms.
            </p>
            <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                FMEA Risk Priority (RPN = S &times; O &times; D)
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Pareto 80/20 Defect Checksheets
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Ishikawa 4-Branch Root Cause
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Assigned Quality Goal: Q10
                </h3>
                <p className="text-xs text-slate-500">Improve Documentation Standard</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Goal Q10 addresses healthcare industry communication defects caused by fragmented manuals and missing clinical SOPs. MediFlow delivers an interactive 9-role User Manual, context-aware FAQs, comprehensive technical specifications, and inline documentation comments throughout the codebase.
            </p>
            <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300">
                In-App SOP Manuals for 9 Roles
              </span>
              <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300">
                Searchable Clinical Help Center
              </span>
              <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300">
                Comprehensive /docs Directory
              </span>
            </div>
          </div>
        </div>

        {/* Technology Architecture */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Software Architecture & Technology Stack
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                Frontend Tier
              </span>
              <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                <li>• Next.js 14 with App Router</li>
                <li>• React 18 & TypeScript (Strict Mode)</li>
                <li>• Tailwind CSS & Lucide Icons</li>
                <li>• Recharts (Pareto & Wait Time telemetry)</li>
                <li>• Axios client with auto JWT interceptor</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider block">
                Backend API Tier
              </span>
              <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                <li>• Python 3.14 FastAPI Async Monolith</li>
                <li>• Pydantic v2 validation schemas</li>
                <li>• Salted bcrypt hashing & JWT tokens</li>
                <li>• ReportLab PDF Report Generation</li>
                <li>• Automated Pytest asynchronous suite</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider block">
                Database & Security
              </span>
              <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                <li>• SQLAlchemy 2.0 Async ORM</li>
                <li>• PostgreSQL & SQLite dual fallback engine</li>
                <li>• Multi-tenant strict hospital_id scoping</li>
                <li>• Role-Based Access Control (RBAC)</li>
                <li>• Poka-Yoke phone & schedule conflict locks</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Quality Principles Checklist */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-3">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Verified Operational Healthcare Workflows
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Real-time Poka-Yoke duplicate patient detection & merge</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Double-booking appointment conflict prevention locking</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Live waiting time calculation from check-in to consultation</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Append-only clinical amendments on signed EMR records</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Bed occupancy board preventing inpatient double-occupancy</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Diagnostic analyte test entry with panic range flagging</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Pharmaceutical batch expiry alerts & stock discrepancy monitoring</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Itemized billing with automated GST and PDF invoice receipt download</span>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
          <Link href="/user-manual" className="hover:underline flex items-center gap-1">
            <BookOpen className="w-4 h-4" /> Open In-App User Manual &rarr;
          </Link>
          <Link href="/help" className="hover:underline flex items-center gap-1">
            <Award className="w-4 h-4" /> Help & FAQs &rarr;
          </Link>
          <Link href="/quality" className="hover:underline flex items-center gap-1">
            <Workflow className="w-4 h-4" /> TQM Quality Center &rarr;
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
