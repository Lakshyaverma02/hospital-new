"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Target,
  Plus,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Activity,
  Layers,
  X,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { CTQRecord } from "@/types";

export default function CTQPage() {
  const [ctqs, setCtqs] = useState<CTQRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    customer_requirement: "Prompt Access to Medical Consultation",
    quality_driver: "Minimize Wait Times & Eliminate Queue Congestion",
    measurable_characteristic: "Average OPD Waiting Time from Arrival to Consultation",
    target_value: 20.0,
    actual_value: 14.5,
    unit: "minutes",
    status: "COMPLIANT",
    measurement_period: "Monthly Telemetry Sync",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/quality/ctq");
      setCtqs(res.data || []);
    } catch (err) {
      console.error("Failed to load CTQ records:", err);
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
      await api.post("/quality/ctq", formData);
      setShowAddModal(false);
      setFormData({
        customer_requirement: "",
        quality_driver: "",
        measurable_characteristic: "",
        target_value: 10,
        actual_value: 8,
        unit: "%",
        status: "COMPLIANT",
        measurement_period: "Monthly Sync",
      });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to create CTQ record.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLIANT":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Compliant
          </span>
        );
      case "AT_RISK":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> At Risk
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Non-Compliant
          </span>
        );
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
              <span className="text-xs text-slate-500">Voice of Customer</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <Target className="w-7 h-7 text-teal-600" />
              Critical to Quality (CTQ) Trees
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Deconstructing Voice of the Customer (VOC) into measurable operational specifications
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-teal-600 text-white rounded-lg hover:bg-teal-700 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Define CTQ Metric
          </button>
        </div>

        {/* Live Synchronization Notice */}
        <div className="bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 rounded-xl p-4 flex items-center gap-3">
          <Activity className="w-5 h-5 text-teal-600 dark:text-teal-400 flex-shrink-0 animate-pulse" />
          <div className="text-xs text-teal-900 dark:text-teal-200">
            <span className="font-bold">Live Clinical Telemetry Sync: </span>
            The waiting time CTQ metric dynamically recalculates against live patient appointment check-in timestamps (<span className="font-mono">apt.waiting_time_minutes</span>) across all completed consultations.
          </div>
        </div>

        {/* CTQ Cards Grid */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Querying CTQ trees...
          </div>
        ) : ctqs.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <Target className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-slate-500 dark:text-slate-400">No CTQ characteristics recorded.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ctqs.map((ctq) => {
              const isCompliant = ctq.actual_value <= ctq.target_value;
              const ratio = Math.min(100, Math.round((ctq.actual_value / (ctq.target_value || 1)) * 100));

              return (
                <div
                  key={ctq.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4 hover:border-teal-200 dark:hover:border-teal-900/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded">
                          VOC Requirement
                        </span>
                        <h3 className="font-bold text-slate-900 dark:text-white text-base mt-1.5">
                          "{ctq.customer_requirement}"
                        </h3>
                      </div>
                      {getStatusBadge(ctq.status)}
                    </div>

                    <div className="space-y-2 mt-4 text-xs">
                      <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg">
                        <span className="font-semibold text-slate-500 block mb-0.5">
                          Quality Driver:
                        </span>
                        <span className="text-slate-800 dark:text-slate-200 font-medium">
                          {ctq.quality_driver}
                        </span>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg">
                        <span className="font-semibold text-slate-500 block mb-0.5">
                          Measurable Characteristic:
                        </span>
                        <span className="text-slate-800 dark:text-slate-200 font-mono">
                          {ctq.measurable_characteristic}
                        </span>
                      </div>
                    </div>

                    {/* Target vs Actual Progress */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">
                          Target Spec: &le; <strong className="text-slate-900 dark:text-white font-mono">{ctq.target_value} {ctq.unit}</strong>
                        </span>
                        <span className="text-slate-500">
                          Live Actual: <strong className={`font-mono text-sm ${isCompliant ? "text-emerald-600" : "text-rose-600"}`}>{ctq.actual_value} {ctq.unit}</strong>
                        </span>
                      </div>

                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isCompliant ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                          style={{ width: `${Math.min(100, (ctq.actual_value / (ctq.target_value * 1.5)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[11px] text-slate-400 font-mono">
                    <span>Audit Cycle: {ctq.measurement_period}</span>
                    <span className="text-teal-600 dark:text-teal-400 font-semibold">
                      {isCompliant ? "Within Tolerance" : "Exceeds Upper Control Limit"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Add CTQ Metric */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Define CTQ Specification</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Voice of Customer (VOC) Requirement *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Prompt access to consultation, accurate medication billing"
                    value={formData.customer_requirement}
                    onChange={(e) => setFormData({ ...formData, customer_requirement: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Quality Driver *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Minimize OPD wait times, Zero prescription errors"
                    value={formData.quality_driver}
                    onChange={(e) => setFormData({ ...formData, quality_driver: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Measurable Characteristic *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Average waiting time in minutes"
                    value={formData.measurable_characteristic}
                    onChange={(e) => setFormData({ ...formData, measurable_characteristic: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Target *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={formData.target_value}
                      onChange={(e) => setFormData({ ...formData, target_value: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Actual
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={formData.actual_value}
                      onChange={(e) => setFormData({ ...formData, actual_value: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      placeholder="minutes, %"
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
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
                    className="px-4 py-2 text-sm font-medium bg-teal-600 hover:bg-teal-700 text-white rounded-lg shadow-sm"
                  >
                    Save CTQ Characteristic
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
