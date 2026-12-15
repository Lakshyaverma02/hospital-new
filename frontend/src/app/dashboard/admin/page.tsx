"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  CalendarCheck,
  Stethoscope,
  Bed,
  CreditCard,
  Pill,
  Clock,
  ShieldAlert,
  ArrowUpRight,
  TrendingUp,
  Activity,
  AlertTriangle,
  Building2,
  FileText,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function HospitalAdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        const res = await api.get("/dashboard/stats");
        setData(res.data);
      } catch (err) {
        console.error("Failed to load admin stats", err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const metrics = data?.metrics || {};
  const charts = data?.charts || {};

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#102A43] font-display">
                Hospital Operations Dashboard
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                LIVE METRICS
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              MediCore Max Super Speciality Healthcare — Multi-Facility Executive View
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/reception"
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
            >
              Reception Desk
            </Link>
            <Link
              href="/dashboard/emergency"
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-900/20 transition-all flex items-center gap-1.5"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Emergency Trauma</span>
            </Link>
          </div>
        </div>

        {/* 1. KEY KPI CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Registered Patients</span>
              <Users className="w-4 h-4 text-[#0056B3]" />
            </div>
            <span className="text-2xl font-black text-[#102A43]">{metrics.totalPatients || 0}</span>
            <span className="text-[10px] text-emerald-600 font-semibold block mt-1">✓ Active UHIDs</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Today&apos;s OPD Visits</span>
              <CalendarCheck className="w-4 h-4 text-[#00A6A6]" />
            </div>
            <span className="text-2xl font-black text-[#102A43]">{metrics.todayAppointments || 0}</span>
            <span className="text-[10px] text-slate-500 font-semibold block mt-1">Scheduled Consults</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Active Clinicians</span>
              <Stethoscope className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-2xl font-black text-[#102A43]">{metrics.totalDoctors || 0}</span>
            <span className="text-[10px] text-purple-600 font-semibold block mt-1">DMC/NMC Verified</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Bed Occupancy</span>
              <Bed className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-2xl font-black text-[#102A43]">{metrics.occupancyRate || 0}%</span>
            <span className="text-[10px] text-amber-600 font-semibold block mt-1">
              {metrics.occupiedBeds || 0} / {metrics.totalBeds || 0} Occupied
            </span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Revenue</span>
              <CreditCard className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-2xl font-black text-emerald-700">₹{(metrics.totalRevenue || 0).toLocaleString()}</span>
            <span className="text-[10px] text-slate-500 font-semibold block mt-1">OPD + IPD + Lab</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Pharmacy Reorders</span>
              <Pill className="w-4 h-4 text-rose-500" />
            </div>
            <span className="text-2xl font-black text-rose-600">{metrics.lowStockMeds || 0}</span>
            <span className="text-[10px] text-rose-600 font-semibold block mt-1">Under Threshold</span>
          </div>
        </div>

        {/* 2. RECHARTS ANALYTICS ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Revenue & Appointment Trends */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-[#102A43] font-display">
                  Monthly Revenue & Patient Volume Trends
                </h3>
                <p className="text-xs text-slate-500">Real database aggregated billing & appointment volume</p>
              </div>
              <span className="text-xs font-bold text-teal-600 flex items-center gap-1">
                <TrendingUp className="w-4 h-4" /> +18.4% QoQ
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.revenueTrends || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff", fontSize: "11px" }}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#0056B3" strokeWidth={3} dot={{ r: 4 }} name="Revenue (₹)" />
                  <Line type="monotone" dataKey="appointments" stroke="#00A6A6" strokeWidth={2} dot={{ r: 3 }} name="Visits" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bed Occupancy Distribution */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#102A43] font-display">
                Bed Status Distribution
              </h3>
              <p className="text-xs text-slate-500">ICU, Private, and General Wards</p>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.bedOccupancyData || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {(charts.bedOccupancyData || []).map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff", fontSize: "11px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#0056B3]" />
                <span className="text-slate-600">Occupied: {metrics.occupiedBeds || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#16A34A]" />
                <span className="text-slate-600">Available: {metrics.availableBeds || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. DEPARTMENT UTILIZATION & QUICK MANAGEMENT */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#102A43] font-display">
              Clinical Department Utilization
            </h3>
            <div className="space-y-3">
              {(charts.departmentUtilization || []).map((dept: any, idx: number) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">{dept.department}</span>
                    <span className="text-slate-500 font-semibold">{dept.utilization}% Capacity ({dept.patients} Patients)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#0056B3] h-full rounded-full"
                      style={{ width: `${dept.utilization}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#102A43] font-display">
              Operational Management Quick Access
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/dashboard/doctor"
                className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#0056B3] transition-colors"
              >
                <Stethoscope className="w-5 h-5 text-[#0056B3] mb-1.5" />
                <span>Doctor Workspace</span>
              </Link>
              <Link
                href="/dashboard/nurse"
                className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#0056B3] transition-colors"
              >
                <Bed className="w-5 h-5 text-teal-600 mb-1.5" />
                <span>Wards & Bed Matrix</span>
              </Link>
              <Link
                href="/dashboard/pharmacy"
                className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#0056B3] transition-colors"
              >
                <Pill className="w-5 h-5 text-purple-600 mb-1.5" />
                <span>Pharmacy Formulary</span>
              </Link>
              <Link
                href="/dashboard/laboratory"
                className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#0056B3] transition-colors"
              >
                <Activity className="w-5 h-5 text-rose-600 mb-1.5" />
                <span>Diagnostic LIMS</span>
              </Link>
              <Link
                href="/dashboard/billing"
                className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#0056B3] transition-colors"
              >
                <CreditCard className="w-5 h-5 text-emerald-600 mb-1.5" />
                <span>Billing & Tax Invoices</span>
              </Link>
              <Link
                href="/dashboard/hr"
                className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#0056B3] transition-colors"
              >
                <Users className="w-5 h-5 text-amber-600 mb-1.5" />
                <span>HR & Staff Roster</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

