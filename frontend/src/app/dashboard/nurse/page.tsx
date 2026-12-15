"use client";

import React, { useEffect, useState } from "react";
import {
  Bed,
  Building2,
  Clock,
  User,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function NurseBedManagementPage() {
  const [bedData, setBedData] = useState<any>(null);
  const [selectedWard, setSelectedWard] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState("");

  const loadBeds = async () => {
    try {
      setLoading(true);
      const res = await api.get("/beds");
      setBedData(res.data);
    } catch (e) {
      console.error("Failed to load beds", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBeds();
  }, []);

  const handleUpdateBedStatus = async (bedId: string, newStatus: string) => {
    try {
      await api.put("/beds", { bedId, status: newStatus });
      setActionSuccess(`Bed status updated to ${newStatus}`);
      loadBeds();
    } catch (e) {
      alert("Failed to update bed status");
    }
  };

  const summary = bedData?.summary || {};
  const beds = bedData?.beds || [];
  const wards = bedData?.wards || [];

  const filteredBeds = selectedWard === "ALL"
    ? beds
    : beds.filter((b: any) => b.wardId === selectedWard);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#102A43] font-display">
                Inpatient Wards & Bed Occupancy Matrix
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                INPATIENT CARE
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Live ward status, critical care beds, sanitization turnaround, and patient admissions
            </p>
          </div>

          <button
            onClick={loadBeds}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Refresh Beds</span>
          </button>
        </div>

        {actionSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{actionSuccess}</span>
          </div>
        )}

        {/* 1. OCCUPANCY SUMMARY METRICS */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Hospital Beds</span>
            <span className="text-2xl font-black text-[#102A43] mt-1 block">{summary.total || 0}</span>
            <span className="text-[10px] text-slate-500">Across 8 Specialized Wards</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-emerald-600 font-bold uppercase block">Available Beds</span>
            <span className="text-2xl font-black text-emerald-600 mt-1 block">{summary.available || 0}</span>
            <span className="text-[10px] text-emerald-600">Ready for Admission</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-[#0056B3] font-bold uppercase block">Occupied Beds</span>
            <span className="text-2xl font-black text-[#0056B3] mt-1 block">{summary.occupied || 0}</span>
            <span className="text-[10px] text-slate-500">Active Inpatients</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-amber-600 font-bold uppercase block">Cleaning / Turnover</span>
            <span className="text-2xl font-black text-amber-600 mt-1 block">{summary.cleaning || 0}</span>
            <span className="text-[10px] text-amber-600">Sanitization in Progress</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Occupancy Rate</span>
            <span className="text-2xl font-black text-[#102A43] mt-1 block">{summary.occupancyRate || 0}%</span>
            <span className="text-[10px] text-teal-600 font-bold">Optimal Capacity</span>
          </div>
        </div>

        {/* 2. WARD FILTER TABS */}
        <div className="bg-white rounded-2xl p-3 border border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSelectedWard("ALL")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              selectedWard === "ALL"
                ? "bg-[#0056B3] text-white shadow-md shadow-blue-700/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            All Wards ({beds.length})
          </button>
          {wards.map((w: any) => (
            <button
              key={w.id}
              onClick={() => setSelectedWard(w.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                selectedWard === w.id
                  ? "bg-[#0056B3] text-white shadow-md shadow-blue-700/20"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {w.name} ({w.beds?.length || 0})
            </button>
          ))}
        </div>

        {/* 3. INTERACTIVE BED MATRIX GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredBeds.map((bed: any) => {
            const isOccupied = bed.status === "OCCUPIED";
            const isAvailable = bed.status === "AVAILABLE";
            const isCleaning = bed.status === "CLEANING";

            return (
              <div
                key={bed.id}
                className={`p-4 rounded-2xl border transition-all shadow-sm flex flex-col justify-between ${
                  isOccupied
                    ? "bg-blue-50/70 border-blue-300"
                    : isAvailable
                    ? "bg-emerald-50/60 border-emerald-300"
                    : isCleaning
                    ? "bg-amber-50/60 border-amber-300"
                    : "bg-slate-50 border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black text-[#102A43] font-mono">{bed.bedNumber}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      isOccupied ? "bg-[#0056B3] text-white" : isAvailable ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"
                    }`}>
                      {bed.status}
                    </span>
                  </div>

                  <span className="text-[11px] font-bold text-slate-600 block">{bed.ward?.name}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Rate: ₹{bed.dailyRate}/day</span>

                  {isOccupied && bed.admissions?.[0] && (
                    <div className="mt-3 p-2 bg-white rounded-lg border border-blue-200 text-[10px] space-y-0.5">
                      <span className="font-bold text-[#102A43] block truncate">
                        {bed.admissions[0].patient?.fullName}
                      </span>
                      <span className="text-[#0056B3] font-mono block">
                        {bed.admissions[0].patient?.uhid}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-2 border-t border-slate-200 flex gap-1">
                  {isOccupied && (
                    <button
                      onClick={() => handleUpdateBedStatus(bed.id, "CLEANING")}
                      className="w-full py-1 text-[10px] font-bold bg-white text-slate-700 hover:bg-slate-100 rounded border border-slate-200"
                    >
                      Discharge / Clean
                    </button>
                  )}
                  {isCleaning && (
                    <button
                      onClick={() => handleUpdateBedStatus(bed.id, "AVAILABLE")}
                      className="w-full py-1 text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded"
                    >
                      Mark Ready
                    </button>
                  )}
                  {isAvailable && (
                    <button
                      onClick={() => handleUpdateBedStatus(bed.id, "MAINTENANCE")}
                      className="w-full py-1 text-[10px] font-bold bg-white text-slate-700 hover:bg-slate-100 rounded border border-slate-200"
                    >
                      Service
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

