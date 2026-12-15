"use client";

import React, { useEffect, useState } from "react";
import {
  Microscope,
  CheckCircle2,
  Clock,
  Search,
  FileText,
  Printer,
  AlertCircle,
  Save,
  Barcode,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function LaboratoryDashboardPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState("");

  const [resultInput, setResultInput] = useState("");
  const [notesInput, setNotesInput] = useState("");

  const loadLabOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get("/laboratory/orders");
      setOrders(res.data || []);
      if (res.data?.length > 0 && !selectedOrder) {
        setSelectedOrder(res.data[0]);
      }
    } catch (e) {
      console.error("Error loading lab orders", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLabOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, nextStatus: string) => {
    try {
      await api.put("/laboratory/orders", {
        orderId,
        status: nextStatus,
        resultValue: resultInput || undefined,
        pathologistNotes: notesInput || undefined,
      });
      setActionSuccess(`Order updated to ${nextStatus}`);
      loadLabOrders();
    } catch (e) {
      alert("Failed to update lab order status");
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
                Laboratory Information Management System (LIMS)
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-cyan-100 text-cyan-800">
                DIAGNOSTICS
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Sample Barcode Tracking, Biochemistry, Hematology, Pathology Verification & Publication
            </p>
          </div>

          <button
            onClick={loadLabOrders}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
          >
            Refresh Lab Worklist
          </button>
        </div>

        {actionSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{actionSuccess}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Orders Worklist */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#102A43]">
                Diagnostic Orders Worklist ({orders.length})
              </span>
              <span className="text-[11px] font-bold text-[#0056B3]">Workflow Status</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {orders.map((ord) => {
                const isSelected = selectedOrder?.id === ord.id;
                return (
                  <div
                    key={ord.id}
                    onClick={() => {
                      setSelectedOrder(ord);
                      setResultInput(ord.resultValue || "");
                      setNotesInput(ord.pathologistNotes || "");
                    }}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected ? "bg-cyan-50/70 border-l-4 border-l-[#00A6A6]" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-mono font-bold text-[#0056B3] block">
                          {ord.orderNumber}
                        </span>
                        <h4 className="text-sm font-bold text-[#102A43]">{ord.test?.testName}</h4>
                        <p className="text-xs text-slate-500">
                          {ord.patient?.fullName} (UHID: {ord.patient?.uhid})
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase block ${
                          ord.status === "PUBLISHED" || ord.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-800"
                            : ord.status === "PROCESSING"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-[#0056B3]"
                        }`}>
                          {ord.status}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                          {ord.sampleBarcode || "NO-BARCODE"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Order Detail & Result Entry */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            {selectedOrder ? (
              <>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Order Reference</span>
                    <h3 className="text-base font-bold text-[#102A43] font-display">
                      {selectedOrder.test?.testName}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Patient: <strong className="text-slate-800">{selectedOrder.patient?.fullName}</strong> | UHID: <strong className="font-mono text-[#0056B3]">{selectedOrder.patient?.uhid}</strong>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Sample Barcode</span>
                    <span className="text-sm font-mono font-black text-[#102A43] bg-white px-2 py-1 rounded border border-slate-200">
                      {selectedOrder.sampleBarcode}
                    </span>
                  </div>
                </div>

                {/* Workflow Status Timeline */}
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200 flex items-center justify-between text-xs text-slate-700">
                  <span className="font-bold text-[#0056B3]">Workflow Progression:</span>
                  <div className="flex items-center gap-1.5 font-bold">
                    <span className={selectedOrder.status !== "ORDERED" ? "text-emerald-600" : "text-[#0056B3]"}>1. Ordered</span>
                    <span>→</span>
                    <span className={selectedOrder.status === "SAMPLE_COLLECTED" || selectedOrder.status === "PROCESSING" || selectedOrder.status === "APPROVED" || selectedOrder.status === "PUBLISHED" ? "text-emerald-600" : "text-slate-400"}>2. Sample</span>
                    <span>→</span>
                    <span className={selectedOrder.status === "APPROVED" || selectedOrder.status === "PUBLISHED" ? "text-emerald-600" : "text-slate-400"}>3. Approved</span>
                    <span>→</span>
                    <span className={selectedOrder.status === "PUBLISHED" ? "text-emerald-600" : "text-slate-400"}>4. Published</span>
                  </div>
                </div>

                {/* Reference Ranges */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Biological Reference Interval:</span>
                  <p className="text-slate-700 font-semibold">{selectedOrder.test?.normalRange || "Standard physiological reference range applies."}</p>
                </div>

                {/* Result Input */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Diagnostic Result Value *
                    </label>
                    <textarea
                      rows={3}
                      value={resultInput}
                      onChange={(e) => setResultInput(e.target.value)}
                      placeholder="e.g. Total Cholesterol: 184 mg/dL, HDL: 46 mg/dL, LDL: 98 mg/dL..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Pathologist Clinical Interpretation / Remarks
                    </label>
                    <textarea
                      rows={2}
                      value={notesInput}
                      onChange={(e) => setNotesInput(e.target.value)}
                      placeholder="Clinical observations, hemolysis status, or recommendations..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                    />
                  </div>
                </div>

                {/* Action Bar */}
                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, "SAMPLE_COLLECTED")}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                  >
                    Mark Sample Collected
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUpdateStatus(selectedOrder.id, "APPROVED")}
                      className="px-4 py-2 bg-[#00A6A6] hover:bg-[#008A8A] text-white rounded-xl text-xs font-bold shadow-sm"
                    >
                      Approve Results
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedOrder.id, "PUBLISHED")}
                      className="px-5 py-2 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md shadow-blue-700/20"
                    >
                      Publish to Patient Portal
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-20 text-center text-slate-400">
                <Microscope className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">Select an order to record diagnostic results.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

