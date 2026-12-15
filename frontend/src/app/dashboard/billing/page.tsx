"use client";

import React, { useEffect, useState } from "react";
import {
  CreditCard,
  Search,
  Plus,
  Printer,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function BillingDashboardPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState("");

  const loadBillingData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/billing/invoices");
      setInvoices(res.data.invoices || []);
      setSummary(res.data.summary || {});
      if (res.data.invoices?.length > 0 && !selectedInvoice) {
        setSelectedInvoice(res.data.invoices[0]);
      }
    } catch (e) {
      console.error("Error loading invoices", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBillingData();
  }, []);

  const handleRecordPayment = async (invoiceId: string, amount: number) => {
    try {
      await api.post("/billing/payments", {
        invoiceId,
        amount,
        paymentMethod: "UPI",
      });
      setActionSuccess("Payment collected and invoice balance cleared!");
      loadBillingData();
    } catch (e) {
      alert("Failed to process payment");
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
                Hospital Billing & Revenue Management
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                FINANCE & GST
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              OPD Consultations, Inpatient Room Tariffs, Pharmacy Dispensing & Lab Diagnostics Billing
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>

        {actionSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{actionSuccess}</span>
          </div>
        )}

        {/* 1. FINANCIAL SUMMARY METRICS */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Invoiced</span>
            <span className="text-2xl font-black text-[#102A43] mt-1 block">
              ₹{(summary.totalBilled || 0).toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500">{summary.totalInvoices || 0} Invoices Issued</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-emerald-600 font-bold uppercase block">Collected Revenue</span>
            <span className="text-2xl font-black text-emerald-700 mt-1 block">
              ₹{(summary.totalCollected || 0).toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-600 font-bold">UPI / Cash / Razorpay</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-rose-500 font-bold uppercase block">Outstanding Balance</span>
            <span className="text-2xl font-black text-rose-600 mt-1 block">
              ₹{(summary.outstanding || 0).toLocaleString()}
            </span>
            <span className="text-[10px] text-rose-500 font-semibold">Pending Settlement</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-[#0056B3] font-bold uppercase block">Indian GST Treatment</span>
            <span className="text-2xl font-black text-[#0056B3] mt-1 block">0% Exempt</span>
            <span className="text-[10px] text-slate-500">Healthcare Clinical Services</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Invoices List */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-[#102A43] uppercase tracking-wider">
                Invoices Ledger ({invoices.length})
              </span>
              <span className="text-[11px] font-bold text-[#0056B3]">Recent Transactions</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {invoices.map((inv) => {
                const isSelected = selectedInvoice?.id === inv.id;
                const isPaid = inv.paymentStatus === "PAID";
                return (
                  <div
                    key={inv.id}
                    onClick={() => setSelectedInvoice(inv)}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected ? "bg-emerald-50/60 border-l-4 border-l-emerald-600" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-bold text-[#102A43] block">
                          {inv.invoiceNumber}
                        </span>
                        <span className="text-xs text-slate-600 block">
                          {inv.patient?.fullName} (UHID: {inv.patient?.uhid})
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-1">
                          Date: {new Date(inv.invoiceDate).toLocaleDateString()} | Mode: {inv.paymentMethod}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-black text-[#102A43] block">
                          ₹{inv.totalAmount}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase block mt-1 ${
                          isPaid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {inv.paymentStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Tax Invoice Printable Preview */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            {selectedInvoice ? (
              <>
                <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Hospital Tax Invoice</span>
                    <h3 className="text-xl font-bold text-[#102A43] font-display">
                      {selectedInvoice.invoiceNumber}
                    </h3>
                    <p className="text-xs text-slate-500">
                      MediCore Max Super Speciality Healthcare Ltd. | GSTIN: 07AAACM1234F1Z8
                    </p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </button>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Billed To</span>
                    <span className="font-bold text-[#102A43] block">{selectedInvoice.patient?.fullName}</span>
                    <span className="text-slate-500 font-mono">UHID: {selectedInvoice.patient?.uhid}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Invoice Date</span>
                    <span className="font-bold text-slate-700">
                      {new Date(selectedInvoice.invoiceDate).toLocaleDateString()}
                    </span>
                    <span className="text-slate-500 block">Payment: {selectedInvoice.paymentMethod}</span>
                  </div>
                </div>

                {/* Itemized Services Breakdown */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase text-slate-500">Itemized Services</span>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
                    {selectedInvoice.items?.map((item: any) => (
                      <div key={item.id} className="p-3 flex items-center justify-between bg-white">
                        <div>
                          <span className="font-bold text-[#102A43] block">{item.description}</span>
                          <span className="text-[11px] text-slate-400">Qty: {item.quantity} × ₹{item.unitPrice}</span>
                        </div>
                        <span className="font-bold text-slate-800">₹{item.totalAmount}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Subtotal, Tax & Total */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-bold">₹{selectedInvoice.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Healthcare GST (0% Exempt):</span>
                    <span className="font-bold">₹0</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-black text-[#102A43]">
                    <span>Total Amount:</span>
                    <span>₹{selectedInvoice.totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Paid Amount:</span>
                    <span>₹{selectedInvoice.paidAmount}</span>
                  </div>
                </div>

                {/* Payment Action if balance pending */}
                {selectedInvoice.balanceAmount > 0 && (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-amber-900 block">Balance Pending</span>
                      <span className="text-sm font-black text-amber-700">₹{selectedInvoice.balanceAmount}</span>
                    </div>
                    <button
                      onClick={() => handleRecordPayment(selectedInvoice.id, selectedInvoice.balanceAmount)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase shadow-sm"
                    >
                      Collect Payment (UPI/Cash)
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-20 text-center text-slate-400">
                <CreditCard className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">Select an invoice to view itemized breakdown and printable receipt.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

