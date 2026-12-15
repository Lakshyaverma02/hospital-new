"use client";

import React, { useEffect, useState } from "react";
import {
  Bed,
  Building,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  LogOut,
  X,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { Ward, Bed as BedType, Admission, Patient, Doctor } from "@/types";

export default function AdmissionsPage() {
  const [wards, setWards] = useState<Ward[]>([]);
  const [beds, setBeds] = useState<BedType[]>([]);
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [selectedAdmissionId, setSelectedAdmissionId] = useState("");
  const [dischargeSummary, setDischargeSummary] = useState("");

  const [admitForm, setAdmitForm] = useState({
    patient_id: "",
    doctor_id: "",
    ward_id: "",
    bed_id: "",
    admission_diagnosis: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [wardsRes, bedsRes, admRes, patsRes, docsRes] = await Promise.all([
        api.get("/wards"),
        api.get("/beds"),
        api.get("/admissions"),
        api.get("/patients"),
        api.get("/doctors"),
      ]);
      setWards(wardsRes.data || []);
      setBeds(bedsRes.data || []);
      setAdmissions(admRes.data || []);
      setPatients(patsRes.data || []);
      setDoctors(docsRes.data || []);
    } catch (err) {
      console.error("Failed to load inpatient data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdmitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/admissions", admitForm);
      setShowAdmitModal(false);
      setAdmitForm({
        patient_id: "",
        doctor_id: "",
        ward_id: "",
        bed_id: "",
        admission_diagnosis: "",
      });
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Admission failed.");
    }
  };

  const handleDischargeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/admissions/${selectedAdmissionId}/discharge`, {
        discharge_summary: dischargeSummary,
        discharge_condition: "Recovered",
      });
      setShowDischargeModal(false);
      setDischargeSummary("");
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Discharge failed.");
    }
  };

  // Filter available beds for selected ward in admit modal
  const availableBeds = beds.filter(
    (b) => b.status === "AVAILABLE" && (!admitForm.ward_id || b.ward_id === admitForm.ward_id)
  );

  return (
    <AppShell>
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Inpatient Wards & Bed Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time ward telemetry, bed state machines, and inpatient clinical admission tracking.
          </p>
        </div>

        <button
          onClick={() => setShowAdmitModal(true)}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-sm shadow-teal-600/20"
        >
          <UserPlus className="w-4 h-4" />
          Admit Patient
        </button>
      </div>

      {/* Real-time Ward Bed Status Board */}
      <div className="mb-8">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Interactive Bed Occupancy Board
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {beds.map((bed) => {
            const isAvail = bed.status === "AVAILABLE";
            return (
              <div
                key={bed.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isAvail
                    ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm"
                    : "bg-teal-50/50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                    {bed.bed_number}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isAvail ? "bg-emerald-500" : "bg-teal-500 animate-pulse"
                    }`}
                  />
                </div>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                    isAvail
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                      : "bg-teal-500/20 text-teal-700 dark:text-teal-300"
                  }`}
                >
                  {bed.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Inpatient Admissions Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
            Current Inpatient Census
          </h3>
          <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full font-bold text-slate-600 dark:text-slate-300">
            {admissions.filter((a) => a.status === "ADMITTED").length} Active Admissions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Admission Ref</th>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Admission Diagnosis</th>
                <th className="px-6 py-4">Admission Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-teal-500 mb-2" />
                    Loading inpatient roster...
                  </td>
                </tr>
              ) : admissions.length > 0 ? (
                admissions.map((adm) => {
                  const pat = patients.find((p) => p.id === adm.patient_id);
                  const isAdmitted = adm.status === "ADMITTED";
                  return (
                    <tr
                      key={adm.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-4 font-mono font-bold text-xs text-teal-600 dark:text-teal-400">
                        {adm.admission_number}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">
                        {pat ? `${pat.first_name} ${pat.last_name}` : "Patient"}
                        <span className="block text-[11px] font-normal text-slate-400">
                          {pat?.patient_id}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs max-w-xs truncate">
                        {adm.admission_diagnosis}
                      </td>
                      <td className="px-6 py-4 text-xs">
                        {new Date(adm.admission_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isAdmitted
                              ? "bg-teal-50 dark:bg-teal-950/60 text-teal-600 border-teal-200"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200"
                          }`}
                        >
                          {adm.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isAdmitted && (
                          <button
                            onClick={() => {
                              setSelectedAdmissionId(adm.id);
                              setShowDischargeModal(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 font-bold text-xs transition-colors flex items-center gap-1 ml-auto"
                          >
                            <LogOut className="w-3 h-3" />
                            Discharge
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-xs">
                    No inpatient admissions recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admission Modal */}
      {showAdmitModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Admit Patient to Inpatient Care
              </h3>
              <button
                onClick={() => setShowAdmitModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdmitSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Patient *
                </label>
                <select
                  required
                  value={admitForm.patient_id}
                  onChange={(e) => setAdmitForm({ ...admitForm, patient_id: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                >
                  <option value="">Select patient...</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.patient_id} - {p.first_name} {p.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Admitting Physician *
                </label>
                <select
                  required
                  value={admitForm.doctor_id}
                  onChange={(e) => setAdmitForm({ ...admitForm, doctor_id: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                >
                  <option value="">Select doctor...</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.user?.full_name || "Doctor"} ({d.specialization})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ward *
                  </label>
                  <select
                    required
                    value={admitForm.ward_id}
                    onChange={(e) => setAdmitForm({ ...admitForm, ward_id: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    <option value="">Select ward...</option>
                    {wards.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.ward_type})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Available Bed *
                  </label>
                  <select
                    required
                    value={admitForm.bed_id}
                    onChange={(e) => setAdmitForm({ ...admitForm, bed_id: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    <option value="">Select bed...</option>
                    {availableBeds.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bed_number}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Admission Diagnosis & Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  value={admitForm.admission_diagnosis}
                  onChange={(e) => setAdmitForm({ ...admitForm, admission_diagnosis: e.target.value })}
                  placeholder="Clinical reason for hospitalization..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAdmitModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors"
                >
                  Confirm Bed Admission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discharge Summary Modal */}
      {showDischargeModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Patient Discharge Summary
              </h3>
              <button
                onClick={() => setShowDischargeModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDischargeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Discharge Summary & Discharge Instructions *
                </label>
                <textarea
                  required
                  rows={4}
                  value={dischargeSummary}
                  onChange={(e) => setDischargeSummary(e.target.value)}
                  placeholder="Detail condition at discharge, recovery status, and follow-up plan..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowDischargeModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors"
                >
                  Finalize Discharge & Release Bed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
