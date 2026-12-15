"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Workflow,
  Plus,
  ArrowLeft,
  ArrowRight,
  Boxes,
  Truck,
  FileInput,
  FileOutput,
  Users,
  X,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { SIPOCMap } from "@/types";

export default function SIPOCPage() {
  const [maps, setMaps] = useState<SIPOCMap[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    process_scope: "",
    suppliers: "",
    inputs: "",
    process_steps: "",
    outputs: "",
    customers: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/quality/sipoc");
      setMaps(res.data || []);
    } catch (err) {
      console.error("Failed to load SIPOC maps:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/quality/sipoc", {
        title: formData.title,
        process_scope: formData.process_scope,
        suppliers: formData.suppliers.split("\n").map((s) => s.trim()).filter(Boolean),
        inputs: formData.inputs.split("\n").map((s) => s.trim()).filter(Boolean),
        process_steps: formData.process_steps.split("\n").map((s) => s.trim()).filter(Boolean),
        outputs: formData.outputs.split("\n").map((s) => s.trim()).filter(Boolean),
        customers: formData.customers.split("\n").map((s) => s.trim()).filter(Boolean),
      });
      setShowAddModal(false);
      setFormData({
        title: "",
        process_scope: "",
        suppliers: "",
        inputs: "",
        process_steps: "",
        outputs: "",
        customers: "",
      });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to create SIPOC map.");
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link
                href="/quality"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Quality Center
              </Link>
              <span className="text-slate-400">•</span>
              <span className="text-xs text-slate-500">Process Mapping</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <Workflow className="w-7 h-7 text-indigo-600" />
              SIPOC Process Architecture
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              High-level operational boundaries: Suppliers &rarr; Inputs &rarr; Process &rarr; Outputs &rarr; Customers
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Map New Process
          </button>
        </div>

        {/* SIPOC Maps List */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading SIPOC maps...
          </div>
        ) : maps.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <Workflow className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-slate-500 dark:text-slate-400">No SIPOC process maps created.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {maps.map((sipoc) => (
              <div
                key={sipoc.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {sipoc.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Scope: {sipoc.process_scope}
                  </p>
                </div>

                {/* 5 Column Grid */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {/* Suppliers */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2 pb-1.5 border-b border-slate-200 dark:border-slate-700">
                        <Truck className="w-3.5 h-3.5" /> Suppliers (S)
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {sipoc.suppliers?.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-1">
                            <span className="text-indigo-500 font-bold">•</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Inputs */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 mb-2 pb-1.5 border-b border-slate-200 dark:border-slate-700">
                        <FileInput className="w-3.5 h-3.5" /> Inputs (I)
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {sipoc.inputs?.map((inp, idx) => (
                          <li key={idx} className="flex items-start gap-1">
                            <span className="text-teal-500 font-bold">•</span>
                            <span>{inp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Process */}
                  <div className="bg-indigo-50/50 dark:bg-indigo-950/30 rounded-lg p-3 border border-indigo-200 dark:border-indigo-800 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-2 pb-1.5 border-b border-indigo-200 dark:border-indigo-800">
                        <Boxes className="w-3.5 h-3.5" /> Process Steps (P)
                      </div>
                      <ol className="space-y-2 text-xs text-slate-800 dark:text-slate-200">
                        {sipoc.process_steps?.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  {/* Outputs */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2 pb-1.5 border-b border-slate-200 dark:border-slate-700">
                        <FileOutput className="w-3.5 h-3.5" /> Outputs (O)
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {sipoc.outputs?.map((out, idx) => (
                          <li key={idx} className="flex items-start gap-1">
                            <span className="text-emerald-500 font-bold">•</span>
                            <span>{out}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Customers */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-2 pb-1.5 border-b border-slate-200 dark:border-slate-700">
                        <Users className="w-3.5 h-3.5" /> Customers (C)
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {sipoc.customers?.map((c, idx) => (
                          <li key={idx} className="flex items-start gap-1">
                            <span className="text-purple-500 font-bold">•</span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal: Add SIPOC */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create SIPOC Process Map</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Process Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Outpatient Clinical Care Workflow"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Operational Scope & Boundaries
                  </label>
                  <input
                    type="text"
                    placeholder="From patient arrival at reception to pharmacy dispensing..."
                    value={formData.process_scope}
                    onChange={(e) => setFormData({ ...formData, process_scope: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Suppliers (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Referring Physicians&#10;Pathology Labs&#10;Insurance Carriers"
                      value={formData.suppliers}
                      onChange={(e) => setFormData({ ...formData, suppliers: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Inputs (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Patient History&#10;Vital Signs&#10;Insurance Pre-auth"
                      value={formData.inputs}
                      onChange={(e) => setFormData({ ...formData, inputs: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Sequential Process Steps (1 per line)
                  </label>
                  <textarea
                    rows={4}
                    placeholder="1. Poka-Yoke Registration Check&#10;2. Triage & Vitals Recording&#10;3. Physician Consultation & ICD-10 Diagnosis&#10;4. Electronic Prescription & Billing Checkout"
                    value={formData.process_steps}
                    onChange={(e) => setFormData({ ...formData, process_steps: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Outputs (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Signed EMR Record&#10;Prescription Order&#10;Itemized Invoice"
                      value={formData.outputs}
                      onChange={(e) => setFormData({ ...formData, outputs: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Customers (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Outpatient&#10;Pharmacy Staff&#10;Hospital Audit Committee"
                      value={formData.customers}
                      onChange={(e) => setFormData({ ...formData, customers: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm"
                  >
                    Save Process Map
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
