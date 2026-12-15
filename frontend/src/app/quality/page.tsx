"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  TrendingDown,
  Clock,
  GitBranch,
  Target,
  BarChart2,
  Workflow,
  RefreshCw,
  FileText,
  Download,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Sliders,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

interface QualityMetrics {
  average_waiting_time_minutes: number;
  duplicate_registration_rate_pct: number;
  appointment_cancellation_rate_pct: number;
  billing_correction_rate_pct: number;
  medicine_stock_discrepancy_rate_pct: number;
  operational_defect_frequency: number;
  open_corrective_actions: number;
  high_priority_risks_count: number;
  fmea_high_rpn_count: number;
  pdca_active_cycles_count: number;
}

export default function QualityDashboardPage() {
  const [metrics, setMetrics] = useState<QualityMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadingPDF, setDownloadingPDF] = useState(false);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const res = await api.get("/quality/dashboard");
      setMetrics(res.data);
    } catch (err) {
      console.error("Failed to load quality metrics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleDownloadReport = async () => {
    try {
      setDownloadingPDF(true);
      const response = await api.get("/quality/report/pdf", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `MediFlow_TQM_Quality_Audit_Report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to generate TQM Audit PDF Report.");
    } finally {
      setDownloadingPDF(false);
    }
  };

  const tqmModules = [
    {
      title: "Failure Mode & Effects Analysis (FMEA)",
      description: "Quantitative risk assessment automating RPN = S x O x D, risk prioritization & mitigations.",
      icon: ShieldAlert,
      href: "/quality/fmea",
      tag: "RPN Calculator",
      color: "text-rose-600 bg-rose-50 dark:bg-rose-950/50",
    },
    {
      title: "SIPOC Process Architecture",
      description: "Visual high-level mapping from Suppliers & Inputs to Processes, Outputs & Customers.",
      icon: Workflow,
      href: "/quality/sipoc",
      tag: "Process Mapping",
      color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50",
    },
    {
      title: "Critical to Quality (CTQ) Trees",
      description: "Voice of the Customer (VOC) decomposed into operational metrics tied to live waiting times.",
      icon: Target,
      href: "/quality/ctq",
      tag: "VOC & Live Waiting",
      color: "text-teal-600 bg-teal-50 dark:bg-teal-950/50",
    },
    {
      title: "Pareto 80/20 Analysis & Checksheets",
      description: "Defect logging checksheets and Pareto chart highlighting the vital few error categories.",
      icon: BarChart2,
      href: "/quality/pareto",
      tag: "80/20 Vital Few",
      color: "text-amber-600 bg-amber-50 dark:bg-amber-950/50",
    },
    {
      title: "Ishikawa (Fishbone) Root Cause",
      description: "Interactive Cause-and-Effect diagrams across People, Process, Code & Infrastructure.",
      icon: GitBranch,
      href: "/quality/fishbone",
      tag: "4-Branch Analysis",
      color: "text-purple-600 bg-purple-50 dark:bg-purple-950/50",
    },
    {
      title: "PDCA Kaizen Improvement Cycles",
      description: "Plan-Do-Check-Act continuous improvement tracker progressing through 4 lifecycle phases.",
      icon: RefreshCw,
      href: "/quality/pdca",
      tag: "Continuous Kaizen",
      color: "text-sky-600 bg-sky-50 dark:bg-sky-950/50",
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                BBAT104 Total Quality Management
              </span>
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                Goal Q10: Improve Documentation
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
              MediFlow TQM Executive Quality Center
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Operational quality governance, statistical process control, risk mitigation & Kaizen workflows
            </p>
          </div>

          <button
            onClick={handleDownloadReport}
            disabled={downloadingPDF}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-teal-600 hover:bg-teal-700 text-white rounded-lg shadow-sm disabled:opacity-50"
          >
            {downloadingPDF ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Export Official TQM Audit PDF
          </button>
        </div>

        {/* Live Quality KPI Metrics Grid */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Querying quality telemetry...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Avg Patient Waiting Time
                </span>
                <Clock className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {metrics?.average_waiting_time_minutes} min
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Target: &le; 20 min • Live CTQ Characteristic
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Poka-Yoke Merge Rate
                </span>
                <ShieldAlert className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {metrics?.duplicate_registration_rate_pct}%
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Duplicate registration screening effectiveness
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  High Risk Modes (RPN &ge; 100)
                </span>
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              </div>
              <div className="mt-2 text-2xl font-bold text-rose-600 font-mono">
                {metrics?.high_priority_risks_count}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                FMEA assessments requiring proactive mitigation
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Active Kaizen Cycles
                </span>
                <RefreshCw className="w-4 h-4 text-teal-600" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {metrics?.pdca_active_cycles_count}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Ongoing Plan-Do-Check-Act quality initiatives
              </p>
            </div>
          </div>
        )}

        {/* TQM Toolset Navigation Cards */}
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
            Total Quality Management Toolset
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tqmModules.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:border-teal-400 dark:hover:border-teal-600 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className={`p-2.5 rounded-lg ${tool.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {tool.tag}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                      {tool.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-teal-600 dark:text-teal-400">
                    <span>Open Module</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Academic Quality Goal Statement Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-xl p-6 text-white">
          <div className="max-w-3xl">
            <span className="text-xs uppercase font-mono tracking-widest text-teal-400 font-semibold">
              Quality Assurance Certification
            </span>
            <h3 className="text-lg font-bold mt-1 text-white">
              Institutional Quality Standard & TQM Methodology
            </h3>
            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              MediFlow implements rigorous Deming-Juran-Ishikawa quality principles to prevent medical errors, streamline clinical workflows, eliminate waiting bottlenecks, and maintain audit-ready electronic medical documentation. Designed & authored by Lakshya Verma (Roll No: 2410302032, B.Tech CSE AI/ML Sec B) under Course BBAT104 Fundamentals of Total Quality Management.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
