"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Plus,
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  Clock,
  Sliders,
  X,
  Loader2,
  HelpCircle,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { FMEAAssessment } from "@/types";

export default function FMEAPage() {
  const [fmeas, setFmeas] = useState<FMEAAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedFmea, setSelectedFmea] = useState<FMEAAssessment | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    process_name: "Patient Admission & Bed Allocation",
    failure_mode: "",
    potential_effect: "",
    potential_cause: "",
    severity: 8,
    occurrence: 5,
    detection: 4,
    recommended_action: "",
    responsible_person: "Clinical Operations Lead",
    action_status: "OPEN",
    residual_severity: 3,
    residual_occurrence: 2,
    residual_detection: 2,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/quality/fmea");
      setFmeas(res.data || []);
    } catch (err) {
      console.error("Failed to load FMEA:", err);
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
      await api.post("/quality/fmea", formData);
      setShowAddModal(false);
      setFormData({
        process_name: "Patient Admission & Bed Allocation",
        failure_mode: "",
        potential_effect: "",
        potential_cause: "",
        severity: 8,
        occurrence: 5,
        detection: 4,
        recommended_action: "",
        responsible_person: "Clinical Operations Lead",
        action_status: "OPEN",
        residual_severity: 3,
        residual_occurrence: 2,
        residual_detection: 2,
      });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to add FMEA assessment.");
    }
  };

  const handleUpdateStatus = async (fmeaId: string, status: string) => {
    try {
      await api.put(`/quality/fmea/${fmeaId}`, { action_status: status });
      await fetchData();
    } catch (err) {
      alert("Failed to update status.");
    }
  };

  const getRpnBadge = (rpn: number) => {
    if (rpn >= 100) {
      return (
        <span className="px-2.5 py-1 rounded text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-mono flex items-center gap-1">
          <AlertTriangle className="w-3.5 h-3.5" /> {rpn} (HIGH RISK)
        </span>
      );
    }
    if (rpn >= 50) {
      return (
        <span className="px-2.5 py-1 rounded text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-mono">
          {rpn} (MEDIUM)
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-mono">
        {rpn} (LOW)
      </span>
    );
  };

  const liveCalculatedRpn = formData.severity * formData.occurrence * formData.detection;
  const liveResidualRpn = formData.residual_severity * formData.residual_occurrence * formData.residual_detection;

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
              <span className="text-xs text-slate-500">Risk Assessment</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <ShieldAlert className="w-7 h-7 text-rose-600" />
              Failure Mode and Effects Analysis (FMEA)
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Quantitative risk prioritization where Risk Priority Number (RPN) = Severity &times; Occurrence &times; Detection
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-rose-600 text-white rounded-lg hover:bg-rose-700 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Failure Mode
          </button>
        </div>

        {/* FMEA Math Formula Banner */}
        <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs">
          <div>
            <span className="text-rose-400 font-bold uppercase tracking-wider block mb-1">
              FMEA Mathematical Standard:
            </span>
            <span>RPN = Severity (1-10) &times; Occurrence (1-10) &times; Detection (1-10)</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-2 py-1 rounded bg-rose-950 text-rose-300 border border-rose-800">
              RPN &ge; 100: Mandatory Mitigation
            </span>
            <span className="px-2 py-1 rounded bg-amber-950 text-amber-300 border border-amber-800">
              50 &le; RPN &lt; 100: Active Monitoring
            </span>
          </div>
        </div>

        {/* FMEA Register Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Calculating risk priority numbers...
            </div>
          ) : fmeas.length === 0 ? (
            <div className="p-12 text-center">
              <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-slate-500 dark:text-slate-400">No FMEA assessment records found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-3 font-semibold">Process / Subsystem</th>
                    <th className="py-3 px-3 font-semibold">Failure Mode & Effect</th>
                    <th className="py-3 px-2 font-semibold text-center">Sev</th>
                    <th className="py-3 px-2 font-semibold text-center">Occ</th>
                    <th className="py-3 px-2 font-semibold text-center">Det</th>
                    <th className="py-3 px-3 font-semibold text-center">RPN</th>
                    <th className="py-3 px-4 font-semibold">Recommended Mitigation</th>
                    <th className="py-3 px-2 font-semibold text-center">Res RPN</th>
                    <th className="py-3 px-3 font-semibold">Status</th>
                    <th className="py-3 px-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                  {fmeas.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-medium text-slate-900 dark:text-white max-w-[150px] truncate">
                        {item.process_name}
                      </td>
                      <td className="py-3 px-3 max-w-[220px]">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {item.failure_mode}
                        </div>
                        <div className="text-[11px] text-slate-500 line-clamp-1">
                          Effect: {item.potential_effect}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center font-mono font-bold">{item.severity}</td>
                      <td className="py-3 px-2 text-center font-mono font-bold">{item.occurrence}</td>
                      <td className="py-3 px-2 text-center font-mono font-bold">{item.detection}</td>
                      <td className="py-3 px-3 text-center">{getRpnBadge(item.rpn)}</td>
                      <td className="py-3 px-4 max-w-[240px]">
                        <div className="text-slate-700 dark:text-slate-300 line-clamp-2">
                          {item.recommended_action}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Owner: {item.responsible_person}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {item.residual_rpn ? item.residual_rpn : "-"}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            item.action_status === "CLOSED" || item.action_status === "MITIGATED"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : item.action_status === "IN_PROGRESS"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          }`}
                        >
                          {item.action_status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <select
                          value={item.action_status}
                          onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
                          className="px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        >
                          <option value="OPEN">OPEN</option>
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="MITIGATED">MITIGATED</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal: Add FMEA Assessment */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Register Failure Mode (FMEA)
                  </h3>
                  <p className="text-xs text-slate-500">Live RPN Calculation</p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Baseline RPN:</div>
                  <div className="text-lg font-bold font-mono text-rose-600">
                    {liveCalculatedRpn}
                  </div>
                </div>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Process / Subsystem *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.process_name}
                    onChange={(e) => setFormData({ ...formData, process_name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Potential Failure Mode *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Double booking of ultrasound room, Incorrect drug concentration"
                    value={formData.failure_mode}
                    onChange={(e) => setFormData({ ...formData, failure_mode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Potential Clinical Effect *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Diagnostic delay, Adverse drug reaction"
                      value={formData.potential_effect}
                      onChange={(e) => setFormData({ ...formData, potential_effect: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Potential Root Cause *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Concurrent booking race condition, Sound-alike label"
                      value={formData.potential_cause}
                      onChange={(e) => setFormData({ ...formData, potential_cause: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* 1-10 Sliders */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-3 border border-slate-200 dark:border-slate-700">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      <span>Severity (1 = Minor, 10 = Hazardous/Fatal)</span>
                      <span className="font-mono text-rose-600 font-bold">{formData.severity}</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={formData.severity}
                      onChange={(e) => setFormData({ ...formData, severity: parseInt(e.target.value) })}
                      className="w-full accent-rose-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      <span>Occurrence (1 = Rare, 10 = Almost Inevitable)</span>
                      <span className="font-mono text-amber-600 font-bold">{formData.occurrence}</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={formData.occurrence}
                      onChange={(e) => setFormData({ ...formData, occurrence: parseInt(e.target.value) })}
                      className="w-full accent-amber-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      <span>Detection (1 = Certain to catch, 10 = Undetectable)</span>
                      <span className="font-mono text-indigo-600 font-bold">{formData.detection}</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={formData.detection}
                      onChange={(e) => setFormData({ ...formData, detection: parseInt(e.target.value) })}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Recommended Poka-Yoke / Mitigation Action *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Implement database row locking, automated unit dose barcode verification..."
                    value={formData.recommended_action}
                    onChange={(e) => setFormData({ ...formData, recommended_action: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Responsible Person / Role
                    </label>
                    <input
                      type="text"
                      value={formData.responsible_person}
                      onChange={(e) => setFormData({ ...formData, responsible_person: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Target Residual RPN
                    </label>
                    <div className="text-sm font-mono font-bold text-emerald-600 py-2">
                      {liveResidualRpn} (Sev:{formData.residual_severity} &times; Occ:{formData.residual_occurrence} &times; Det:{formData.residual_detection})
                    </div>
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
                    className="px-4 py-2 text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-sm"
                  >
                    Save Failure Mode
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
