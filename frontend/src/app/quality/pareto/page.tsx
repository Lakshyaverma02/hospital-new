"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart2,
  Plus,
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  FileCheck,
  Filter,
  X,
  Loader2,
  Layers,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from "recharts";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { ParetoItem, QualityDefect } from "@/types";
import { formatDate } from "@/lib/utils";

export default function ParetoPage() {
  const [paretoItems, setParetoItems] = useState<ParetoItem[]>([]);
  const [totalDefects, setTotalDefects] = useState(0);
  const [defects, setDefects] = useState<QualityDefect[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLogModal, setShowLogModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"chart" | "checksheet">("chart");

  const [formData, setFormData] = useState({
    category: "REGISTRATION_DUPLICATE",
    description: "",
    severity: "HIGH",
    status: "INVESTIGATING",
    root_cause_category: "SOFTWARE_CODE",
    root_cause_detail: "",
    corrective_action: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [paretoRes, defectRes] = await Promise.all([
        api.get("/quality/pareto"),
        api.get("/quality/defects"),
      ]);
      setParetoItems(paretoRes.data?.items || []);
      setTotalDefects(paretoRes.data?.total_defects || 0);
      setDefects(defectRes.data || []);
    } catch (err) {
      console.error("Failed to load Pareto data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/quality/defects", formData);
      setShowLogModal(false);
      setFormData({
        category: "REGISTRATION_DUPLICATE",
        description: "",
        severity: "HIGH",
        status: "INVESTIGATING",
        root_cause_category: "SOFTWARE_CODE",
        root_cause_detail: "",
        corrective_action: "",
      });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to log defect.");
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case "CRITICAL":
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-600 text-white">CRITICAL</span>;
      case "HIGH":
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-500 text-white">HIGH</span>;
      case "MEDIUM":
        return <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">MEDIUM</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">LOW</span>;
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
              <span className="text-xs text-slate-500">Defect Analytics</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <BarChart2 className="w-7 h-7 text-amber-600" />
              Pareto 80/20 Analysis & Defect Checksheets
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Separating the vital few defect categories from the trivial many based on empirical hospital telemetry
            </p>
          </div>

          <button
            onClick={() => setShowLogModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm"
          >
            <Plus className="w-4 h-4" /> Log Operational Defect
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab("chart")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 flex items-center gap-2 ${
              activeTab === "chart"
                ? "border-amber-600 text-amber-600 dark:text-amber-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            <BarChart2 className="w-4 h-4" /> Pareto 80/20 Distribution
          </button>
          <button
            onClick={() => setActiveTab("checksheet")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 flex items-center gap-2 ${
              activeTab === "checksheet"
                ? "border-amber-600 text-amber-600 dark:text-amber-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            <FileCheck className="w-4 h-4" /> Operational Checksheets ({defects.length})
          </button>
        </div>

        {activeTab === "chart" ? (
          <div className="space-y-6">
            {/* Pareto Statistical Explanation */}
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200">
              <div>
                <span className="font-bold">Total Observed Defects: </span>
                <span className="font-mono text-sm font-bold text-amber-700 dark:text-amber-300">{totalDefects} instances</span>
                <p className="mt-0.5 text-amber-800 dark:text-amber-300/80">
                  The dashed red horizontal line marks the 80% cumulative threshold. Categories to the left represent the <strong>vital few</strong> requiring immediate engineering intervention.
                </p>
              </div>
            </div>

            {/* Recharts Composed Chart */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
                Cumulative Defect Frequency vs Percentage
              </h3>
              {loading ? (
                <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" /> Computing Pareto distribution...
                </div>
              ) : paretoItems.length === 0 ? (
                <div className="p-12 text-center text-slate-400">No defect records to analyze.</div>
              ) : (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={paretoItems} margin={{ top: 20, right: 30, left: 10, bottom: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis
                        dataKey="category"
                        tick={{ fontSize: 11 }}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                      />
                      <YAxis yAxisId="left" orientation="left" stroke="#f59e0b" label={{ value: "Frequency", angle: -90, position: "insideLeft", fontSize: 11 }} />
                      <YAxis yAxisId="right" orientation="right" domain={[0, 100]} stroke="#6366f1" label={{ value: "Cumulative %", angle: 90, position: "insideRight", fontSize: 11 }} />
                      <Tooltip />
                      <Legend verticalAlign="top" height={36} />
                      <ReferenceLine yAxisId="right" y={80} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "80% Cutoff", fill: "#ef4444", fontSize: 10 }} />
                      <Bar yAxisId="left" dataKey="count" name="Defect Count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      <Line yAxisId="right" type="monotone" dataKey="cumulative_percentage" name="Cumulative %" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Pareto Ranking Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Rank</th>
                    <th className="py-2.5 px-4 font-semibold">Defect Category</th>
                    <th className="py-2.5 px-4 font-semibold text-center">Frequency</th>
                    <th className="py-2.5 px-4 font-semibold text-center">Relative Share (%)</th>
                    <th className="py-2.5 px-4 font-semibold text-center">Cumulative (%)</th>
                    <th className="py-2.5 px-4 font-semibold">Classification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200 font-mono">
                  {paretoItems.map((item, idx) => {
                    const isVitalFew = item.cumulative_percentage <= 80 || (idx > 0 && paretoItems[idx - 1].cumulative_percentage < 80);
                    return (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-4 font-bold">{idx + 1}</td>
                        <td className="py-2.5 px-4 font-sans font-medium text-slate-900 dark:text-white">
                          {item.category}
                        </td>
                        <td className="py-2.5 px-4 text-center font-bold">{item.count}</td>
                        <td className="py-2.5 px-4 text-center text-slate-600 dark:text-slate-300">
                          {item.percentage}%
                        </td>
                        <td className="py-2.5 px-4 text-center font-bold text-indigo-600 dark:text-indigo-400">
                          {item.cumulative_percentage}%
                        </td>
                        <td className="py-2.5 px-4 font-sans">
                          {isVitalFew ? (
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                              Vital Few (Priority)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                              Trivial Many
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Checksheet Tab */
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-3 font-semibold">Defect ID</th>
                    <th className="py-3 px-3 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Description</th>
                    <th className="py-3 px-2 font-semibold">Severity</th>
                    <th className="py-3 px-3 font-semibold">Root Cause Discipline</th>
                    <th className="py-3 px-4 font-semibold">Corrective Action</th>
                    <th className="py-3 px-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                  {defects.map((def) => (
                    <tr key={def.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-mono font-bold text-amber-600 dark:text-amber-400">
                        {def.defect_id}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                        {def.category.replace("_", " ")}
                      </td>
                      <td className="py-3 px-4 max-w-[220px]">
                        <p className="line-clamp-2 text-slate-700 dark:text-slate-300">
                          {def.description}
                        </p>
                      </td>
                      <td className="py-3 px-2">{getSeverityBadge(def.severity)}</td>
                      <td className="py-3 px-3">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {def.root_cause_category || "GENERAL"}
                        </span>
                      </td>
                      <td className="py-3 px-4 max-w-[240px]">
                        <p className="line-clamp-2 text-slate-600 dark:text-slate-400">
                          {def.corrective_action || "Under investigation"}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {def.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal: Log Defect */}
        {showLogModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Log Operational Defect</h3>
                <button onClick={() => setShowLogModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleLogSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Defect Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="REGISTRATION_DUPLICATE">REGISTRATION_DUPLICATE (Patient Duplication)</option>
                    <option value="WAITING_TIME_EXCEEDED">WAITING_TIME_EXCEEDED (Excessive OPD Wait)</option>
                    <option value="BILLING_DISPUTE">BILLING_DISPUTE (Tariff/Insurance Discrepancy)</option>
                    <option value="STOCK_OUT">STOCK_OUT (Medicine Inventory Deficit)</option>
                    <option value="SLOT_CONFLICT">SLOT_CONFLICT (Double Appointment Booking)</option>
                    <option value="PRESCRIPTION_DISCREPANCY">PRESCRIPTION_DISCREPANCY (Dispensing Mismatch)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Defect Description *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Specific operational failure observed..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Severity
                    </label>
                    <select
                      value={formData.severity}
                      onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="CRITICAL">CRITICAL</option>
                      <option value="HIGH">HIGH</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="LOW">LOW</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ishikawa Discipline
                    </label>
                    <select
                      value={formData.root_cause_category}
                      onChange={(e) => setFormData({ ...formData, root_cause_category: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="PEOPLE">PEOPLE (Training, human error)</option>
                      <option value="PROCESS">PROCESS (Workflow bottleneck)</option>
                      <option value="SOFTWARE_CODE">SOFTWARE_CODE (Bug, race condition)</option>
                      <option value="INFRASTRUCTURE">INFRASTRUCTURE (Hardware, network)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Corrective / Poka-Yoke Action
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Preventative mechanism to stop recurrence..."
                    value={formData.corrective_action}
                    onChange={(e) => setFormData({ ...formData, corrective_action: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowLogModal(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm"
                  >
                    Record Defect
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
