"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Search,
  Plus,
  Briefcase,
  DollarSign,
  Calendar,
  CheckCircle2,
  Clock,
  Building2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function HRDashboardPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [actionSuccess, setActionSuccess] = useState("");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    designation: "Senior Staff Nurse",
    department: "Critical Care Nursing",
    salary: "60000",
    phone: "",
    email: "",
  });

  const loadHRData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/hr/employees");
      setEmployees(res.data.employees || []);
      setSummary(res.data.summary || {});
    } catch (e) {
      console.error("Failed to load HR data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHRData();
  }, []);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/hr/employees", form);
      setActionSuccess("Employee registered successfully!");
      setShowAddModal(false);
      setForm({
        firstName: "",
        lastName: "",
        designation: "Senior Staff Nurse",
        department: "Critical Care Nursing",
        salary: "60000",
        phone: "",
        email: "",
      });
      loadHRData();
    } catch (e) {
      alert("Failed to register employee");
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#102A43] font-display">
                Human Capital & Staff Management
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                HR & ROSTER
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Clinical & Administrative Personnel Roster, Shift Allocation, Payroll & Leave Approvals
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-blue-700/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Onboard Employee</span>
          </button>
        </div>

        {actionSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{actionSuccess}</span>
          </div>
        )}

        {/* 1. HR SUMMARY CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Onboarded Staff</span>
            <span className="text-2xl font-black text-[#102A43] mt-1 block">{summary.totalStaff || 0}</span>
            <span className="text-[10px] text-slate-500">Physicians, Nursing & Administrative Officers</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-emerald-600 font-bold uppercase block">Monthly Payroll Outlay</span>
            <span className="text-2xl font-black text-emerald-700 mt-1 block">
              ₹{(summary.totalPayroll || 0).toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500">Gross Monthly CTC</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-[#0056B3] font-bold uppercase block">Average Remuneration</span>
            <span className="text-2xl font-black text-[#0056B3] mt-1 block">
              ₹{(summary.averageSalary || 0).toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500">Monthly Compensation Benchmark</span>
          </div>
        </div>

        {/* 2. EMPLOYEE ROSTER TABLE */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-[#102A43] font-display border-b border-slate-100 pb-3">
            Active Employee Directory & Designations ({employees.length})
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="p-3">Employee Code</th>
                  <th className="p-3">Full Name</th>
                  <th className="p-3">Designation</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Monthly Salary</th>
                  <th className="p-3">Contact Email</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/60">
                    <td className="p-3 font-mono font-bold text-[#0056B3]">{emp.employeeCode}</td>
                    <td className="p-3 font-bold text-[#102A43]">
                      {emp.firstName} {emp.lastName}
                    </td>
                    <td className="p-3 font-semibold text-slate-700">{emp.designation}</td>
                    <td className="p-3 text-slate-500">{emp.department}</td>
                    <td className="p-3 font-black text-slate-900">₹{emp.salary.toLocaleString()}</td>
                    <td className="p-3 font-mono text-slate-500">{emp.email}</td>
                    <td className="p-3 text-right">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                        {emp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ONBOARD MODAL */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-bold text-[#102A43] font-display">Onboard Staff Member</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddEmployee} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">First Name *</label>
                    <input
                      type="text"
                      required
                      value={form.firstName}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      placeholder="e.g. Meenakshi"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Last Name *</label>
                    <input
                      type="text"
                      required
                      value={form.lastName}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      placeholder="e.g. Sundaram"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Designation</label>
                    <input
                      type="text"
                      value={form.designation}
                      onChange={(e) => setForm({ ...form, designation: e.target.value })}
                      placeholder="e.g. Head Ward Nurse"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Department</label>
                    <input
                      type="text"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      placeholder="e.g. Critical Care"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Monthly Salary (₹)</label>
                    <input
                      type="number"
                      value={form.salary}
                      onChange={(e) => setForm({ ...form, salary: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Mobile Phone</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91-98110-00000"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl font-bold uppercase shadow-md shadow-blue-700/20"
                  >
                    Confirm Registration
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

