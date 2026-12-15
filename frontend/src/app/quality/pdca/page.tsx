"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Plus,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ChevronRight,
  TrendingUp,
  FileCheck,
  User,
  X,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { PDCACycle } from "@/types";

export default function PDCAPage() {
  const [cycles, setCycles] = useState<PDCACycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCycle, setSelectedCycle] = useState<PDCACycle | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    problem_statement: "",
    baseline_metrics: "",
    improvement_target: "",
    plan_actions: "",
    responsible_person: "Quality Steering Committee",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/quality/pdca");
      setCycles(res.data || []);
    } catch (err) {
      console.error("Failed to load PDCA cycles:", err);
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
      await api.post("/quality/pdca", formData);
      setShowAddModal(false);
      setFormData({
        title: "",
        problem_statement: "",
        baseline_metrics: "",
        improvement_target: "",
        plan_actions: "",
        responsible_person: "Quality Steering Committee",
      });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to initiate PDCA cycle.");
    }
  };

  const handleStageAdvance = async (cycleId: string, nextStatus: PDCACycle["status"]) => {
    try {
      await api.put(`/quality/pdca/${cycleId}`, { status: nextStatus });
      await fetchData();
    } catch (err) {
      alert("Failed to advance cycle stage.");
    }
  };

  const stages: { key: PDCACycle["status"]; title: string; color: string; desc: string }[] = [
    { key: "PLAN", title: "1. PLAN", color: "border-sky-500 bg-sky-50/50 dark:bg-sky-950/20", desc: "Identify root cause & design countermeasures" },
    { key: "DO", title: "2. DO", color: "border-amber-500 bg-amber-50/50 dark:bg-amber-950/20", desc: "Pilot trial execution & process implementation" },
    { key: "CHECK", title: "3. CHECK", color: "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20", desc: "Audit results against baseline specifications" },
    { key: "ACT", title: "4. ACT", color: "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20", desc: "Institutionalize SOPs & standard training" },
  ];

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
              <span className="text-xs text-slate-500">Deming Cycle</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <RefreshCw className="w-7 h-7 text-sky-600" />
              Plan-Do-Check-Act (PDCA) Kaizen Tracker
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Iterative 4-stage continuous quality improvement method for operational hospital excellence
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white rounded-lg shadow-sm"
          >
            <Plus className="w-4 h-4" /> Initiate Kaizen Cycle
          </button>
        </div>

        {/* 4-Stage Kanban Board */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading Kaizen continuous improvement cycles...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {stages.map((stage) => {
              const stageCycles = cycles.filter((c) => c.status === stage.key);

              return (
                <div
                  key={stage.key}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    {/* Stage Header */}
                    <div className="pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {stage.title}
                        </span>
                        <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center">
                          {stageCycles.length}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{stage.desc}</p>
                    </div>

                    {/* Cycle Cards */}
                    <div className="space-y-3">
                      {stageCycles.length === 0 ? (
                        <div className="p-6 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-lg text-xs text-slate-400">
                          No active cycles in this phase
                        </div>
                      ) : (
                        stageCycles.map((cycle) => (
                          <div
                            key={cycle.id}
                            className={`p-3.5 rounded-lg border shadow-xs space-y-2.5 ${stage.color}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                                {cycle.cycle_id}
                              </span>
                              <span className="text-[10px] text-slate-500 font-medium">
                                Owner: {cycle.responsible_person}
                              </span>
                            </div>

                            <h4 className="font-bold text-slate-900 dark:text-white text-xs leading-snug">
                              {cycle.title}
                            </h4>

                            <div className="text-[11px] space-y-1 text-slate-600 dark:text-slate-300">
                              <div>
                                <span className="font-semibold text-slate-500">Target:</span> {cycle.improvement_target}
                              </div>
                            </div>

                            {/* Stage Progression Buttons */}
                            <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                              <button
                                onClick={() => setSelectedCycle(cycle)}
                                className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                              >
                                View Details &rarr;
                              </button>

                              {stage.key === "PLAN" && (
                                <button
                                  onClick={() => handleStageAdvance(cycle.id, "DO")}
                                  className="px-2 py-0.5 text-[10px] font-bold bg-amber-600 text-white rounded hover:bg-amber-700"
                                >
                                  Deploy (DO) &rarr;
                                </button>
                              )}
                              {stage.key === "DO" && (
                                <button
                                  onClick={() => handleStageAdvance(cycle.id, "CHECK")}
                                  className="px-2 py-0.5 text-[10px] font-bold bg-indigo-600 text-white rounded hover:bg-indigo-700"
                                >
                                  Audit (CHECK) &rarr;
                                </button>
                              )}
                              {stage.key === "CHECK" && (
                                <button
                                  onClick={() => handleStageAdvance(cycle.id, "ACT")}
                                  className="px-2 py-0.5 text-[10px] font-bold bg-emerald-600 text-white rounded hover:bg-emerald-700"
                                >
                                  Standardize (ACT) &rarr;
                                </button>
                              )}
                              {stage.key === "ACT" && (
                                <button
                                  onClick={() => handleStageAdvance(cycle.id, "COMPLETED")}
                                  className="px-2 py-0.5 text-[10px] font-bold bg-slate-800 text-white rounded hover:bg-slate-900"
                                >
                                  Complete &check;
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: View Cycle Details */}
        {selectedCycle && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400">
                    {selectedCycle.cycle_id} • Current Phase: {selectedCycle.status}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedCycle.title}
                  </h3>
                </div>
                <button onClick={() => setSelectedCycle(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="font-bold text-slate-500 block mb-1">Problem Statement:</span>
                  <p className="text-slate-800 dark:text-slate-200">{selectedCycle.problem_statement}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <span className="font-bold text-slate-500 block mb-1">Baseline Metric:</span>
                    <p className="text-slate-800 dark:text-slate-200 font-mono">{selectedCycle.baseline_metrics}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <span className="font-bold text-slate-500 block mb-1">Improvement Target:</span>
                    <p className="text-slate-800 dark:text-slate-200 font-mono font-bold text-emerald-600">{selectedCycle.improvement_target}</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="font-bold text-slate-500 block mb-1">Plan Actions:</span>
                  <p className="text-slate-800 dark:text-slate-200">{selectedCycle.plan_actions}</p>
                </div>

                {selectedCycle.do_implementation_notes && (
                  <div className="p-3 bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <span className="font-bold text-amber-700 dark:text-amber-300 block mb-1">Do (Implementation Notes):</span>
                    <p className="text-slate-800 dark:text-slate-200">{selectedCycle.do_implementation_notes}</p>
                  </div>
                )}

                {selectedCycle.check_measured_results && (
                  <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 rounded-lg">
                    <span className="font-bold text-indigo-700 dark:text-indigo-300 block mb-1">Check (Measured Results):</span>
                    <p className="text-slate-800 dark:text-slate-200">{selectedCycle.check_measured_results}</p>
                  </div>
                )}

                {selectedCycle.act_standardization_plan && (
                  <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <span className="font-bold text-emerald-700 dark:text-emerald-300 block mb-1">Act (Standardization Plan):</span>
                    <p className="text-slate-800 dark:text-slate-200">{selectedCycle.act_standardization_plan}</p>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => setSelectedCycle(null)}
                  className="px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Initiate Kaizen Cycle */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Initiate Kaizen PDCA Cycle</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cycle Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Reduction of OPD Check-In Bottlenecks"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Problem Statement *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Current operational defect or delay being addressed..."
                    value={formData.problem_statement}
                    onChange={(e) => setFormData({ ...formData, problem_statement: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Baseline Metric *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 28 min wait time"
                      value={formData.baseline_metrics}
                      onChange={(e) => setFormData({ ...formData, baseline_metrics: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Improvement Target *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. < 15 min wait time"
                      value={formData.improvement_target}
                      onChange={(e) => setFormData({ ...formData, improvement_target: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phase 1 (PLAN) Actions *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Specific countermeasures planned for pilot test..."
                    value={formData.plan_actions}
                    onChange={(e) => setFormData({ ...formData, plan_actions: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Responsible Owner
                  </label>
                  <input
                    type="text"
                    value={formData.responsible_person}
                    onChange={(e) => setFormData({ ...formData, responsible_person: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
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
                    className="px-4 py-2 text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white rounded-lg shadow-sm"
                  >
                    Launch Cycle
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
