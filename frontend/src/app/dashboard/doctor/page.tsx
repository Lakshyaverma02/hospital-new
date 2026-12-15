"use client";

import React, { useEffect, useState } from "react";
import {
  Stethoscope,
  CalendarCheck,
  Clock,
  User,
  FileText,
  Activity,
  CheckCircle2,
  Plus,
  Pill,
  Microscope,
  Save,
  AlertCircle,
  Loader2,
  ChevronRight,
  Eye,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function DoctorDashboardPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingConsultation, setSavingConsultation] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // EMR Form State
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [treatmentPlan, setTreatmentPlan] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [vitalSigns, setVitalSigns] = useState({
    bp: "120/80",
    pulse: "72",
    temp: "98.4",
    spo2: "99%",
    weight: "70",
  });

  // Prescription items state
  const [prescriptionItems, setPrescriptionItems] = useState<any[]>([
    { medicineName: "Augmentin 625 Duo", dosage: "1 Tablet", frequency: "1-0-1", timing: "AFTER_FOOD", duration: "5 days", instructions: "Take with water" },
  ]);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const res = await api.get("/appointments");
      setAppointments(res.data || []);
      if (res.data?.length > 0 && !selectedAppointment) {
        setSelectedAppointment(res.data[0]);
      }
    } catch (e) {
      console.error("Error loading doctor appointments", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleAddMedicine = () => {
    setPrescriptionItems([
      ...prescriptionItems,
      { medicineName: "", dosage: "1 Tablet", frequency: "1-0-1", timing: "AFTER_FOOD", duration: "5 days", instructions: "" },
    ]);
  };

  const handleUpdateMedicine = (index: number, field: string, value: string) => {
    const updated = [...prescriptionItems];
    updated[index][field] = value;
    setPrescriptionItems(updated);
  };

  const handleRemoveMedicine = (index: number) => {
    setPrescriptionItems(prescriptionItems.filter((_, i) => i !== index));
  };

  const handleSaveConsultation = async () => {
    if (!selectedAppointment) return;
    setSavingConsultation(true);
    setSuccessMessage("");

    try {
      const payload = {
        patientId: selectedAppointment.patientId,
        doctorId: selectedAppointment.doctorId,
        appointmentId: selectedAppointment.id,
        chiefComplaint: chiefComplaint || selectedAppointment.symptoms || "Outpatient Clinical Review",
        symptoms,
        vitalSigns,
        diagnosis: diagnosis || "Clinical consultation finalized.",
        treatmentPlan,
        followUpDate,
        prescriptionItems: prescriptionItems.filter((p) => p.medicineName.trim().length > 0),
        status: "FINALIZED",
      };

      await api.post("/medical-records", payload);

      // Update appointment status to COMPLETED
      await api.put(`/appointments/${selectedAppointment.id}`, { status: "COMPLETED" });

      setSuccessMessage("Consultation finalized and electronic prescription issued successfully!");
      loadAppointments();
    } catch (e: any) {
      console.error("Failed to save consultation", e);
    } finally {
      setSavingConsultation(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#102A43] font-display">
                Clinician Consultation Workspace & EMR
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-[#0056B3]">
                OPD CLINIC
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Live Patient Queue, Digital Medical Records, ICD-10 Diagnoses, and Electronic Prescriptions
            </p>
          </div>

          <button
            onClick={loadAppointments}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
          >
            Refresh Queue
          </button>
        </div>

        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: OPD Queue */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-[#102A43] uppercase tracking-wider">
                Today&apos;s Patient Queue ({appointments.length})
              </span>
              <span className="text-[11px] font-bold text-[#0056B3]">Sorted by Slot</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {appointments.map((apt) => {
                const isSelected = selectedAppointment?.id === apt.id;
                return (
                  <div
                    key={apt.id}
                    onClick={() => {
                      setSelectedAppointment(apt);
                      setChiefComplaint(apt.symptoms || "");
                    }}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected ? "bg-blue-50/70 border-l-4 border-l-[#0056B3]" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-black text-[#102A43] block font-display">
                          {apt.patient?.fullName || "Patient"}
                        </span>
                        <span className="text-[11px] text-[#0056B3] font-bold">
                          UHID: {apt.patient?.uhid}
                        </span>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                          {apt.symptoms || "Routine Consultation"}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 block">
                          {apt.timeSlot}
                        </span>
                        <span className={`text-[10px] font-bold uppercase mt-1 block ${
                          apt.status === "COMPLETED" ? "text-emerald-600" : "text-amber-600"
                        }`}>
                          {apt.status}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Active Consultation EMR Dossier */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            {selectedAppointment ? (
              <>
                {/* Active Patient Summary Header */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Consulting Patient</span>
                    <h3 className="text-base font-bold text-[#102A43] font-display">
                      {selectedAppointment.patient?.fullName} ({selectedAppointment.patient?.gender})
                    </h3>
                    <span className="text-xs text-[#0056B3] font-semibold">
                      UHID: {selectedAppointment.patient?.uhid} | Phone: {selectedAppointment.patient?.phone}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 bg-blue-100 text-[#0056B3] rounded-lg">
                      Slot: {selectedAppointment.timeSlot} ({selectedAppointment.appointmentDate})
                    </span>
                  </div>
                </div>

                {/* Vitals Input Strip */}
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                    Patient Vital Signs Check
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Blood Pressure</span>
                      <input
                        type="text"
                        value={vitalSigns.bp}
                        onChange={(e) => setVitalSigns({ ...vitalSigns, bp: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-bold text-slate-800 mt-1"
                      />
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Heart Rate</span>
                      <input
                        type="text"
                        value={vitalSigns.pulse}
                        onChange={(e) => setVitalSigns({ ...vitalSigns, pulse: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-bold text-slate-800 mt-1"
                      />
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Temperature</span>
                      <input
                        type="text"
                        value={vitalSigns.temp}
                        onChange={(e) => setVitalSigns({ ...vitalSigns, temp: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-bold text-slate-800 mt-1"
                      />
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">SpO2 Level</span>
                      <input
                        type="text"
                        value={vitalSigns.spo2}
                        onChange={(e) => setVitalSigns({ ...vitalSigns, spo2: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-bold text-slate-800 mt-1"
                      />
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Weight (kg)</span>
                      <input
                        type="text"
                        value={vitalSigns.weight}
                        onChange={(e) => setVitalSigns({ ...vitalSigns, weight: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-bold text-slate-800 mt-1"
                      />
                    </div>
                  </div>
                </div>

                {/* Chief Complaints & Clinical Findings */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Chief Complaint *
                    </label>
                    <textarea
                      rows={2}
                      value={chiefComplaint}
                      onChange={(e) => setChiefComplaint(e.target.value)}
                      placeholder="e.g. Recurrent retrosternal heaviness on exertion..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Clinical Observations & Physical Exam
                    </label>
                    <textarea
                      rows={2}
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      placeholder="e.g. S1/S2 audible, bilateral chest clear, no pedal edema..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                    />
                  </div>
                </div>

                {/* Provisional Diagnosis & Plan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Provisional Diagnosis (ICD-10) *
                    </label>
                    <input
                      type="text"
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      placeholder="e.g. Essential Hypertension (I10), Angina Pectoris (I20)"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Follow-up Date
                    </label>
                    <input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                    />
                  </div>
                </div>

                {/* Electronic Prescription (Rx) Builder */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1.5">
                      <Pill className="w-4 h-4 text-[#0056B3]" />
                      <span>Electronic Prescription (Rx Items)</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleAddMedicine}
                      className="px-3 py-1 bg-blue-50 text-[#0056B3] hover:bg-blue-100 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Drug
                    </button>
                  </div>

                  <div className="space-y-2">
                    {prescriptionItems.map((item, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs items-center">
                        <div className="sm:col-span-4">
                          <input
                            type="text"
                            placeholder="Medicine Name (e.g. Telma 40)"
                            value={item.medicineName}
                            onChange={(e) => handleUpdateMedicine(idx, "medicineName", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <input
                            type="text"
                            placeholder="Dosage (1 Tab)"
                            value={item.dosage}
                            onChange={(e) => handleUpdateMedicine(idx, "dosage", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <input
                            type="text"
                            placeholder="Frequency (1-0-1)"
                            value={item.frequency}
                            onChange={(e) => handleUpdateMedicine(idx, "frequency", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <input
                            type="text"
                            placeholder="Duration (5 days)"
                            value={item.duration}
                            onChange={(e) => handleUpdateMedicine(idx, "duration", e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5"
                          />
                        </div>
                        <div className="sm:col-span-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveMedicine(idx)}
                            className="text-xs text-rose-500 hover:text-rose-700 font-semibold"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Finalize Action */}
                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <button
                    onClick={handleSaveConsultation}
                    disabled={savingConsultation}
                    className="px-6 py-3 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-blue-700/20 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {savingConsultation ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Medical Record...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Finalize Consultation & Issue Rx</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="py-20 text-center text-slate-400">
                <Stethoscope className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">Select a patient from the queue to start clinical examination.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

