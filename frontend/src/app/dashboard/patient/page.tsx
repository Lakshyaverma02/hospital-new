"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  User,
  Calendar,
  FileText,
  CreditCard,
  Microscope,
  Pill,
  Download,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  ShieldCheck,
  Building2,
  Printer,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function PatientPortalPage() {
  const [patientData, setPatientData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"APPOINTMENTS" | "PRESCRIPTIONS" | "LAB_REPORTS" | "INVOICES">("APPOINTMENTS");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPatientProfile() {
      try {
        setLoading(true);
        // Default to Rahul Mehra (UHID: MC-DEL-2026-0001) for test patient
        const res = await api.get("/patients/MC-DEL-2026-0001");
        setPatientData(res.data);
      } catch (e) {
        console.error("Error loading patient portal", e);
      } finally {
        setLoading(false);
      }
    }
    loadPatientProfile();
  }, []);

  const appointments = patientData?.appointments || [];
  const medicalRecords = patientData?.medicalRecords || [];
  const prescriptions = patientData?.prescriptions || [];
  const labOrders = patientData?.labOrders || [];
  const invoices = patientData?.invoices || [];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Profile Card */}
        <div className="bg-gradient-to-r from-[#102A43] via-[#0056B3] to-[#004494] text-white p-6 sm:p-8 rounded-3xl shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center font-bold text-2xl text-teal-300 border border-white/20 shrink-0">
                {patientData?.fullName?.charAt(0) || "P"}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black font-display text-white">
                    {patientData?.fullName || "Rahul Mehra"}
                  </h1>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-teal-400/20 text-teal-200 border border-teal-300/30 font-mono">
                    UHID: {patientData?.uhid || "MC-DEL-2026-0001"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-100">
                  <span>Gender: {patientData?.gender}</span>
                  <span>Blood: {patientData?.bloodGroup || "B+"}</span>
                  <span>DOB: {patientData?.dateOfBirth}</span>
                  <span>Mobile: {patientData?.phone}</span>
                </div>
              </div>
            </div>

            <Link
              href="/book-appointment"
              className="px-5 py-3 bg-[#00A6A6] hover:bg-[#008A8A] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-teal-900/30 shrink-0"
            >
              <Calendar className="w-4 h-4" />
              <span>Book New Appointment</span>
            </Link>
          </div>
        </div>

        {/* Portal Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("APPOINTMENTS")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "APPOINTMENTS"
                ? "bg-[#0056B3] text-white shadow-md shadow-blue-700/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Appointments ({appointments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("PRESCRIPTIONS")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "PRESCRIPTIONS"
                ? "bg-[#0056B3] text-white shadow-md shadow-blue-700/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Pill className="w-4 h-4" />
            <span>Prescriptions ({prescriptions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("LAB_REPORTS")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "LAB_REPORTS"
                ? "bg-[#0056B3] text-white shadow-md shadow-blue-700/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Microscope className="w-4 h-4" />
            <span>Diagnostic Reports ({labOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("INVOICES")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "INVOICES"
                ? "bg-[#0056B3] text-white shadow-md shadow-blue-700/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Invoices & Receipts ({invoices.length})</span>
          </button>
        </div>

        {/* TAB 1: APPOINTMENTS */}
        {activeTab === "APPOINTMENTS" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#102A43] font-display">
              Consultation Schedule & History
            </h3>

            {appointments.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No appointment records found.</p>
            ) : (
              <div className="space-y-3">
                {appointments.map((apt: any) => (
                  <div
                    key={apt.id}
                    className="p-5 rounded-2xl bg-[#F5F9FC] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-[#102A43]">{apt.appointmentNumber}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          apt.status === "COMPLETED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-blue-100 text-[#0056B3]"
                        }`}>
                          {apt.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#102A43] mt-1">{apt.doctor?.fullName}</h4>
                      <p className="text-xs text-slate-500">{apt.department?.name}</p>
                      <p className="text-xs text-[#0056B3] font-bold mt-1">
                        📅 {apt.appointmentDate} at {apt.timeSlot}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-700">Fee: ₹{apt.consultationFee}</span>
                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Pass</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRESCRIPTIONS */}
        {activeTab === "PRESCRIPTIONS" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#102A43] font-display">
              Digital Electronic Prescriptions (Rx)
            </h3>

            {prescriptions.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No prescriptions issued yet.</p>
            ) : (
              <div className="space-y-4">
                {prescriptions.map((rx: any) => (
                  <div key={rx.id} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-black text-[#0056B3]">{rx.prescriptionNumber}</span>
                        <h4 className="text-sm font-bold text-[#102A43]">Prescribing Consultant: {rx.doctor?.fullName}</h4>
                        <span className="text-xs text-slate-400">Date: {new Date(rx.date).toLocaleDateString()}</span>
                      </div>
                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 bg-white border border-slate-200 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Rx</span>
                      </button>
                    </div>

                    <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
                      <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Prescribed Formulary:</span>
                      {rx.items?.map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-none">
                          <span className="font-bold text-[#102A43]">{item.medicineName}</span>
                          <span className="text-slate-500 font-medium">{item.dosage} | {item.frequency} | {item.duration}</span>
                        </div>
                      ))}
                    </div>

                    {rx.instructions && (
                      <p className="text-xs text-slate-600 italic">Instructions: {rx.instructions}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DIAGNOSTIC REPORTS */}
        {activeTab === "LAB_REPORTS" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#102A43] font-display">
              Diagnostic Laboratory & Imaging Reports
            </h3>

            {labOrders.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No laboratory orders recorded.</p>
            ) : (
              <div className="space-y-3">
                {labOrders.map((order: any) => (
                  <div
                    key={order.id}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-[#102A43]">{order.orderNumber}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 uppercase">
                          {order.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#102A43] mt-1">{order.test?.testName}</h4>
                      <p className="text-xs text-slate-500">Barcode: {order.sampleBarcode} | Department: {order.test?.department}</p>
                      {order.resultValue && (
                        <p className="text-xs font-semibold text-emerald-700 mt-1">
                          Result: {order.resultValue}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => window.print()}
                      className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Report</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: INVOICES & PAYMENTS */}
        {activeTab === "INVOICES" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#102A43] font-display">
              Billing Invoices & Receipts
            </h3>

            {invoices.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No invoice history found.</p>
            ) : (
              <div className="space-y-3">
                {invoices.map((inv: any) => (
                  <div
                    key={inv.id}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-[#102A43]">{inv.invoiceNumber}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          inv.paymentStatus === "PAID" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {inv.paymentStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Date: {new Date(inv.invoiceDate).toLocaleDateString()} | Method: {inv.paymentMethod}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Amount</span>
                        <span className="text-base font-black text-[#102A43]">₹{inv.totalAmount}</span>
                      </div>
                      <button
                        onClick={() => window.print()}
                        className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Tax Invoice</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

