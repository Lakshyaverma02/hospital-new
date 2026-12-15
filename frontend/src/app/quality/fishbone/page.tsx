"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  GitBranch,
  Plus,
  ArrowLeft,
  Users,
  Cpu,
  Server,
  Workflow,
  AlertCircle,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { FishboneAnalysis } from "@/types";

export default function FishbonePage() {
  const [analyses, setAnalyses] = useState<FishboneAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAnalysis, setSelectedAnalysis] = useState<FishboneAnalysis | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    problem_statement: "",
    people_causes: "",
    process_causes: "",
    software_code_causes: "",
    infrastructure_causes: "",
    mitigation_summary: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/quality/fishbone");
      const data = res.data || [];
      setAnalyses(data);
      if (data.length > 0 && !selectedAnalysis) {
        setSelectedAnalysis(data[0]);
      }
    } catch (err) {
      console.error("Failed to load Fishbone analyses:", err);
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
      const res = await api.post("/quality/fishbone", {
        problem_statement: formData.problem_statement,
        people_causes: formData.people_causes.split("\n").map((s) => s.trim()).filter(Boolean),
        process_causes: formData.process_causes.split("\n").map((s) => s.trim()).filter(Boolean),
        software_code_causes: formData.software_code_causes.split("\n").map((s) => s.trim()).filter(Boolean),
        infrastructure_causes: formData.infrastructure_causes.split("\n").map((s) => s.trim()).filter(Boolean),
        mitigation_summary: formData.mitigation_summary,
      });
      setShowAddModal(false);
      setFormData({
        problem_statement: "",
        people_causes: "",
        process_causes: "",
        software_code_causes: "",
        infrastructure_causes: "",
        mitigation_summary: "",
      });
      await fetchData();
      setSelectedAnalysis(res.data);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to create Fishbone analysis.");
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
              <span className="text-xs text-slate-500">Root Cause Discovery</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <GitBranch className="w-7 h-7 text-purple-600" />
              Ishikawa Cause-and-Effect (Fishbone) Analysis
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Multi-disciplinary root cause breakdown across People, Process, Software Code & Infrastructure
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-sm"
          >
            <Plus className="w-4 h-4" /> New Cause-and-Effect Analysis
          </button>
        </div>

        {/* Problem Selector Bar */}
        {analyses.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Analyses:</span>
            {analyses.map((a) => (
              <button
                key={a.id}
                onClick={() => setSelectedAnalysis(a)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedAnalysis?.id === a.id
                    ? "bg-purple-600 text-white shadow-sm"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50"
                }`}
              >
                {a.problem_statement}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Constructing Ishikawa diagrams...
          </div>
        ) : !selectedAnalysis ? (
          <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <GitBranch className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-slate-500 dark:text-slate-400">No Ishikawa diagrams found.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Visual Fishbone Canvas */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm overflow-x-auto">
              <div className="min-w-[800px]">
                {/* Upper Ribs (People & Process) */}
                <div className="grid grid-cols-2 gap-8 mb-6">
                  {/* Branch 1: People */}
                  <div className="bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 rounded-xl p-4 relative">
                    <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-indigo-700 dark:text-indigo-300 pb-2 border-b border-indigo-200 dark:border-indigo-800 mb-3">
                      <Users className="w-4 h-4" /> 1. People (Personnel & Training)
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {selectedAnalysis.people_causes?.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 bg-white dark:bg-slate-800 p-2 rounded border border-indigo-100 dark:border-indigo-900/60 shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Branch 2: Process */}
                  <div className="bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 rounded-xl p-4 relative">
                    <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-teal-700 dark:text-teal-300 pb-2 border-b border-teal-200 dark:border-teal-800 mb-3">
                      <Workflow className="w-4 h-4" /> 2. Process (Workflows & Protocols)
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {selectedAnalysis.process_causes?.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 bg-white dark:bg-slate-800 p-2 rounded border border-teal-100 dark:border-teal-900/60 shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 flex-shrink-0" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Central Horizontal Spine & Fish Head */}
                <div className="relative py-4 flex items-center">
                  {/* Central Spine Line */}
                  <div className="h-1.5 bg-slate-400 dark:bg-slate-600 rounded-full flex-1" />

                  {/* Arrow Point */}
                  <div className="w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-l-12 border-l-slate-400 dark:border-l-slate-600" />

                  {/* The Problem Statement (Fish Head) */}
                  <div className="ml-4 max-w-xs bg-rose-600 text-white rounded-xl p-4 shadow-md text-left flex-shrink-0 border-2 border-rose-700">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-200 block">
                      Observed Effect (Problem)
                    </span>
                    <h3 className="text-sm font-bold mt-1 leading-snug">
                      {selectedAnalysis.problem_statement}
                    </h3>
                  </div>
                </div>

                {/* Lower Ribs (Software Code & Infrastructure) */}
                <div className="grid grid-cols-2 gap-8 mt-6">
                  {/* Branch 3: Software Code */}
                  <div className="bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 rounded-xl p-4 relative">
                    <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-purple-700 dark:text-purple-300 pb-2 border-b border-purple-200 dark:border-purple-800 mb-3">
                      <Cpu className="w-4 h-4" /> 3. Software Code (Algorithms & Architecture)
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {selectedAnalysis.software_code_causes?.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 bg-white dark:bg-slate-800 p-2 rounded border border-purple-100 dark:border-purple-900/60 shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Branch 4: Infrastructure */}
                  <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4 relative">
                    <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-700 dark:text-amber-300 pb-2 border-b border-amber-200 dark:border-amber-800 mb-3">
                      <Server className="w-4 h-4" /> 4. Infrastructure (Hardware & Network)
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {selectedAnalysis.infrastructure_causes?.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 bg-white dark:bg-slate-800 p-2 rounded border border-amber-100 dark:border-amber-900/60 shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Mitigation Action Plan Banner */}
            {selectedAnalysis.mitigation_summary && (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-5 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  Engineering Mitigation & Countermeasures
                </div>
                <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                  {selectedAnalysis.mitigation_summary}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Modal: Construct Fishbone */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">New Fishbone Analysis</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Problem Statement (The Effect / Fish Head) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Excessive Patient Waiting Time in Outpatient Clinic"
                    value={formData.problem_statement}
                    onChange={(e) => setFormData({ ...formData, problem_statement: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      1. People Causes (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Doctor late arrival&#10;Receptionist double duty&#10;Insufficient triage training"
                      value={formData.people_causes}
                      onChange={(e) => setFormData({ ...formData, people_causes: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      2. Process Causes (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Batch appointment booking&#10;Manual paper chart pulling&#10;No walk-in buffer slot"
                      value={formData.process_causes}
                      onChange={(e) => setFormData({ ...formData, process_causes: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      3. Software Code Causes (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="No slot conflict validation lock&#10;Slow unindexed patient search query&#10;Missing arrival notification webhook"
                      value={formData.software_code_causes}
                      onChange={(e) => setFormData({ ...formData, software_code_causes: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      4. Infrastructure Causes (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Single token printer bottleneck&#10;Intermittent Wi-Fi disconnect in OPD&#10;Old workstation lag"
                      value={formData.infrastructure_causes}
                      onChange={(e) => setFormData({ ...formData, infrastructure_causes: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mitigation Strategy & Corrective Actions
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Implement real-time appointment locking, automated triage check-in kiosks..."
                    value={formData.mitigation_summary}
                    onChange={(e) => setFormData({ ...formData, mitigation_summary: e.target.value })}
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
                    className="px-4 py-2 text-sm font-medium bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-sm"
                  >
                    Save Fishbone Diagram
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
