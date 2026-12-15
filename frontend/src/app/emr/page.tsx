"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Stethoscope,
  Activity,
  ShieldCheck,
  Plus,
  History,
  Lock,
  Pill,
  CheckCircle2,
  Calendar,
  AlertCircle,
  X,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { Patient, MedicalRecord, Doctor } from "@/types";

export default function EMRPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [showEncounterModal, setShowEncounterModal] = useState(false);
  const [showAmendModal, setShowAmendModal] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState<string>("");

  // New Clinical Note Form
  const [encounterData, setEncounterData] = useState({
    chief_complaint: "",
    history_of_present_illness: "",
    examination_notes: "",
    diagnosis_icd10: "I10",
    diagnosis_description: "Essential (Primary) Hypertension",
    treatment_plan: "",
    dietary_advice: "Low sodium, DASH diet, regular exercise",
    follow_up_date: "",
  });

  // Amendment Form
  const [amendReason, setAmendReason] = useState("");
  const [amendContent, setAmendContent] = useState("");

  // Load patient directory
  useEffect(() => {
    async function loadPatients() {
      try {
        const res = await api.get("/patients");
        const list = res.data || [];
        setPatients(list);
        if (list.length > 0) {
          setSelectedPatientId(list[0].id);
        }
      } catch (err) {
        console.error("Failed to load patients for EMR:", err);
      }
    }
    loadPatients();
  }, []);

  // Fetch patient medical records when selected patient changes
  useEffect(() => {
    if (!selectedPatientId) return;

    async function loadHistory() {
      setLoading(true);
      try {
        const res = await api.get(`/medical-records/patient/${selectedPatientId}`);
        setMedicalRecords(res.data || []);
      } catch (err) {
        console.error("Failed to load medical history:", err);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, [selectedPatientId]);

  // Handle Clinical Note Creation
  const handleEncounterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/medical-records", {
        patient_id: selectedPatientId,
        ...encounterData,
      });
      setShowEncounterModal(false);
      // Reload history
      const res = await api.get(`/medical-records/patient/${selectedPatientId}`);
      setMedicalRecords(res.data || []);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to save medical record.");
    }
  };

  // Sign Clinical Record
  const handleSignRecord = async (recordId: string) => {
    try {
      await api.post(`/medical-records/${recordId}/sign`);
      const res = await api.get(`/medical-records/patient/${selectedPatientId}`);
      setMedicalRecords(res.data || []);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Signing failed.");
    }
  };

  // Submit Append-Only Amendment
  const handleAmendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/medical-records/${selectedRecordId}/amend`, {
        amended_content: amendContent,
        reason_for_amendment: amendReason,
      });
      setShowAmendModal(false);
      setAmendContent("");
      setAmendReason("");
      const res = await api.get(`/medical-records/patient/${selectedPatientId}`);
      setMedicalRecords(res.data || []);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to append amendment.");
    }
  };

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  return (
    <AppShell>
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Electronic Medical Records (EMR)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Clinical encounter documentation with physician digital sign-off and append-only amendment audit logs.
          </p>
        </div>

        <button
          onClick={() => setShowEncounterModal(true)}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-sm shadow-teal-600/20"
        >
          <Plus className="w-4 h-4" />
          Document Clinical Encounter
        </button>
      </div>

      {/* Patient Selector Strip */}
      <div className="mb-6 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Active Patient:
          </span>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-teal-500 outline-none"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.patient_id} - {p.first_name} {p.last_name} ({p.gender}, DOB: {p.date_of_birth})
              </option>
            ))}
          </select>
        </div>

        {selectedPatient && (
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="text-slate-400">Blood Group: </span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {selectedPatient.blood_group || "N/A"}
              </span>
            </div>
            {selectedPatient.allergies && (
              <div>
                <span className="text-rose-500 font-semibold">Allergies: </span>
                <span className="font-bold text-rose-600">{selectedPatient.allergies}</span>
              </div>
            )}
            {selectedPatient.chronic_conditions && (
              <div>
                <span className="text-amber-500 font-semibold">Conditions: </span>
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {selectedPatient.chronic_conditions}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Medical Encounters Timeline */}
      <div className="space-y-6">
        {loading ? (
          <div className="p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-teal-500 mb-2" />
            Loading electronic health records...
          </div>
        ) : medicalRecords.length > 0 ? (
          medicalRecords.map((rec) => (
            <div
              key={rec.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
            >
              {/* Record Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded">
                    {rec.record_number}
                  </span>
                  <span className="text-xs text-slate-400">
                    Encounter Date: {new Date(rec.consultation_date).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {rec.is_signed ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                      <Lock className="w-3 h-3" />
                      <span>Signed & Attested</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSignRecord(rec.id)}
                      className="px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Sign Note
                    </button>
                  )}

                  {rec.is_signed && (
                    <button
                      onClick={() => {
                        setSelectedRecordId(rec.id);
                        setShowAmendModal(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center gap-1"
                    >
                      <History className="w-3 h-3 text-teal-500" />
                      Append Amendment
                    </button>
                  )}
                </div>
              </div>

              {/* Clinical Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Chief Complaint & History
                  </h4>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {rec.chief_complaint}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Primary Clinical Diagnosis
                  </h4>
                  <p className="text-sm font-bold text-teal-700 dark:text-teal-300">
                    {rec.diagnosis_description}
                  </p>
                  {rec.diagnosis_icd10 && (
                    <span className="text-[10px] text-slate-400 font-mono">
                      ICD-10 Code: {rec.diagnosis_icd10}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Treatment Plan & Recommendations
                </h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {rec.treatment_plan}
                </p>
              </div>

              {/* Prescriptions Section */}
              {rec.prescriptions && rec.prescriptions.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                    <Pill className="w-3.5 h-3.5 text-teal-500" />
                    <span>Prescribed Pharmaceuticals</span>
                  </div>
                  <div className="space-y-1.5">
                    {rec.prescriptions.map((rx) =>
                      rx.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                              {item.medicine_name}
                            </span>
                            <span className="text-slate-400 ml-2">
                              {item.dosage} • {item.frequency} ({item.duration_days} days)
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-teal-600 dark:text-teal-400">
                            Qty: {item.quantity_prescribed}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Append-Only Amendments History */}
              {rec.amendments && rec.amendments.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
                  <h4 className="text-xs font-bold text-amber-800 dark:text-amber-300 mb-2 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-amber-600" />
                    <span>Append-Only Clinical Amendments Log</span>
                  </h4>
                  <div className="space-y-2">
                    {rec.amendments.map((am) => (
                      <div
                        key={am.id}
                        className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 text-xs"
                      >
                        <p className="font-bold text-slate-900 dark:text-slate-100">
                          {am.amended_content}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          Justification: {am.reason_for_amendment} • Logged: {new Date(am.amended_at).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-xs">
            No medical records documented for this patient. Click "Document Clinical Encounter" to begin.
          </div>
        )}
      </div>

      {/* New Encounter Modal */}
      {showEncounterModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Document Clinical Encounter
              </h3>
              <button
                onClick={() => setShowEncounterModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEncounterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Chief Complaint *
                </label>
                <input
                  type="text"
                  required
                  value={encounterData.chief_complaint}
                  onChange={(e) => setEncounterData({ ...encounterData, chief_complaint: e.target.value })}
                  placeholder="e.g. Chest tightness on exertion for 2 weeks"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ICD-10 Code
                  </label>
                  <input
                    type="text"
                    value={encounterData.diagnosis_icd10}
                    onChange={(e) => setEncounterData({ ...encounterData, diagnosis_icd10: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Diagnosis Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={encounterData.diagnosis_description}
                    onChange={(e) => setEncounterData({ ...encounterData, diagnosis_description: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Examination Notes & Clinical Findings
                </label>
                <textarea
                  rows={2}
                  value={encounterData.examination_notes}
                  onChange={(e) => setEncounterData({ ...encounterData, examination_notes: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Treatment Plan & Clinical Prescriptions *
                </label>
                <textarea
                  rows={3}
                  required
                  value={encounterData.treatment_plan}
                  onChange={(e) => setEncounterData({ ...encounterData, treatment_plan: e.target.value })}
                  placeholder="Detail clinical management, prescribed medications, and dosage..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEncounterModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors"
                >
                  Save Clinical Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Append-Only Amendment Modal */}
      {showAmendModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Append Clinical Amendment
                </h3>
                <p className="text-xs text-slate-500">
                  Signed clinical records cannot be overwritten; formal amendments are appended with audit timestamps.
                </p>
              </div>
              <button
                onClick={() => setShowAmendModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAmendSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Amended Clinical Observation *
                </label>
                <textarea
                  required
                  rows={3}
                  value={amendContent}
                  onChange={(e) => setAmendContent(e.target.value)}
                  placeholder="State the additional or amended clinical findings..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Amendment *
                </label>
                <input
                  type="text"
                  required
                  value={amendReason}
                  onChange={(e) => setAmendReason(e.target.value)}
                  placeholder="e.g. Echocardiogram report received post-consultation"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAmendModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors"
                >
                  Append Amendment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
