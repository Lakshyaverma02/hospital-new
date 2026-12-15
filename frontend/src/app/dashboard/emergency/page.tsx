"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldAlert,
  PhoneCall,
  Activity,
  UserPlus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
  Bed,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function EmergencyDashboardPage() {
  const [triages, setTriages] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [actionSuccess, setActionSuccess] = useState("");

  const [triageForm, setTriageForm] = useState({
    patientName: "",
    age: "45",
    gender: "MALE",
    contactPhone: "",
    triageLevel: "RED_IMMEDIATE",
    symptoms: "",
    attendingDoctor: "Dr. Tamorish Kole (Emergency Medicine)",
    assignedBed: "ER-BAY-B01",
  });

  const loadEmergencyData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/emergency");
      setTriages(res.data.triages || []);
      setSummary(res.data.summary || {});
    } catch (e) {
      console.error("Failed to load emergency data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmergencyData();
  }, []);

  const handleRegisterTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/emergency", triageForm);
      setActionSuccess("Emergency triage patient admitted to trauma bay!");
      setShowAddModal(false);
      setTriageForm({
        patientName: "",
        age: "45",
        gender: "MALE",
        contactPhone: "",
        triageLevel: "RED_IMMEDIATE",
        symptoms: "",
        attendingDoctor: "Dr. Tamorish Kole (Emergency Medicine)",
        assignedBed: "ER-BAY-B01",
      });
      loadEmergencyData();
    } catch (e) {
      alert("Failed to register triage");
    }
  };

  const handleUpdateTriageStatus = async (triageId: string, status: string) => {
    try {
      await api.put("/emergency", { triageId, status });
      setActionSuccess(`Patient triage status updated to ${status}`);
      loadEmergencyData();
    } catch (e) {
      alert("Failed to update status");
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Emergency Top Alert Banner */}
        <div className="bg-rose-600 text-white p-6 rounded-2xl shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
              <ShieldAlert className="w-7 h-7 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black font-display text-white">
                  Emergency Trauma Operations & Triage
                </h1>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-white text-rose-700">
                  CODE RED READY
                </span>
              </div>
              <p className="text-xs text-rose-100 mt-0.5">
                Golden Hour Resuscitation, ACLS Protocols, STEMI & Acute Stroke Pathways (Helpline: 1066)
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-white hover:bg-rose-50 text-rose-700 rounded-xl text-xs font-black uppercase tracking-wider shadow-md shrink-0 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Admit Trauma Case</span>
          </button>
        </div>

        {actionSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{actionSuccess}</span>
          </div>
        )}

        {/* 1. TRIAGE CATEGORY CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-rose-50 p-5 rounded-2xl border-2 border-rose-300 shadow-sm">
            <div className="flex items-center justify-between text-rose-700 mb-1">
              <span className="text-xs font-black uppercase tracking-wider">Red Triage (Immediate)</span>
              <span className="w-3 h-3 rounded-full bg-rose-600 animate-ping" />
            </div>
            <span className="text-3xl font-black text-rose-700">{summary.redCount || 0}</span>
            <p className="text-[11px] text-rose-600 mt-1">Life-threatening: Resuscitation within 0 minutes</p>
          </div>

          <div className="bg-amber-50 p-5 rounded-2xl border-2 border-amber-300 shadow-sm">
            <div className="flex items-center justify-between text-amber-700 mb-1">
              <span className="text-xs font-black uppercase tracking-wider">Yellow Triage (Urgent)</span>
              <Clock className="w-4 h-4" />
            </div>
            <span className="text-3xl font-black text-amber-700">{summary.yellowCount || 0}</span>
            <p className="text-[11px] text-amber-600 mt-1">Potentially serious: Assessment within 15 minutes</p>
          </div>

          <div className="bg-emerald-50 p-5 rounded-2xl border-2 border-emerald-300 shadow-sm">
            <div className="flex items-center justify-between text-emerald-700 mb-1">
              <span className="text-xs font-black uppercase tracking-wider">Green Triage (Non-Urgent)</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-3xl font-black text-emerald-700">{summary.greenCount || 0}</span>
            <p className="text-[11px] text-emerald-600 mt-1">Minor injuries: Evaluation within 60 minutes</p>
          </div>
        </div>

        {/* 2. EMERGENCY QUEUE */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-[#102A43] font-display border-b border-slate-100 pb-3">
            Active Emergency Queue & Trauma Bed Assignments ({triages.length})
          </h3>

          <div className="divide-y divide-slate-100">
            {triages.map((t) => {
              const isRed = t.triageLevel === "RED_IMMEDIATE";
              const isYellow = t.triageLevel === "YELLOW_URGENT";
              return (
                <div key={t.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${
                        isRed
                          ? "bg-rose-600 text-white animate-pulse"
                          : isYellow
                          ? "bg-amber-500 text-white"
                          : "bg-emerald-600 text-white"
                      }`}>
                        {t.triageLevel.replace("_", " ")}
                      </span>
                      <h4 className="text-base font-bold text-[#102A43]">
                        {t.patientName} ({t.age} Yrs, {t.gender})
                      </h4>
                    </div>

                    <p className="text-xs text-slate-700 font-semibold">{t.symptoms}</p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <span>Attending: <strong>{t.attendingDoctor}</strong></span>
                      <span>Trauma Bay: <strong className="font-mono text-[#0056B3]">{t.assignedBed}</strong></span>
                      <span>Arrived: {new Date(t.arrivalTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {t.status === "ACTIVE" ? (
                      <>
                        <button
                          onClick={() => handleUpdateTriageStatus(t.id, "ADMITTED")}
                          className="px-3.5 py-1.5 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold shadow-sm"
                        >
                          Admit to ICU/Ward
                        </button>
                        <button
                          onClick={() => handleUpdateTriageStatus(t.id, "DISCHARGED")}
                          className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                        >
                          Discharge
                        </button>
                      </>
                    ) : (
                      <span className="px-3 py-1 rounded bg-slate-100 text-slate-600 text-xs font-bold uppercase">
                        {t.status}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* MODAL */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-bold text-[#102A43] font-display">Admit Trauma / Triage Patient</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">
                  ✕
                </button>
              </div>

              <form onSubmit={handleRegisterTriage} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Patient Name *</label>
                    <input
                      type="text"
                      required
                      value={triageForm.patientName}
                      onChange={(e) => setTriageForm({ ...triageForm, patientName: e.target.value })}
                      placeholder="e.g. Suresh Oberoi"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Triage Urgency *</label>
                    <select
                      value={triageForm.triageLevel}
                      onChange={(e) => setTriageForm({ ...triageForm, triageLevel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold text-rose-700"
                    >
                      <option value="RED_IMMEDIATE">RED (Immediate Resuscitation)</option>
                      <option value="YELLOW_URGENT">YELLOW (Urgent Intervention)</option>
                      <option value="GREEN_NON_URGENT">GREEN (Non-Urgent / Stable)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Age</label>
                    <input
                      type="number"
                      value={triageForm.age}
                      onChange={(e) => setTriageForm({ ...triageForm, age: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Gender</label>
                    <select
                      value={triageForm.gender}
                      onChange={(e) => setTriageForm({ ...triageForm, gender: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block font-bold uppercase text-slate-500 mb-1">Presenting Symptoms *</label>
                    <textarea
                      required
                      rows={2}
                      value={triageForm.symptoms}
                      onChange={(e) => setTriageForm({ ...triageForm, symptoms: e.target.value })}
                      placeholder="e.g. Acute severe dyspnea, suspected anaphylaxis or STEMI..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Assigned ER Bed</label>
                    <input
                      type="text"
                      value={triageForm.assignedBed}
                      onChange={(e) => setTriageForm({ ...triageForm, assignedBed: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Attending Clinician</label>
                    <input
                      type="text"
                      value={triageForm.attendingDoctor}
                      onChange={(e) => setTriageForm({ ...triageForm, attendingDoctor: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold uppercase shadow-md shadow-rose-900/20"
                  >
                    Admit to Trauma Bay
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

