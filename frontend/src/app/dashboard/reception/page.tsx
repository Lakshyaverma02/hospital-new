"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  UserPlus,
  Calendar,
  CheckCircle2,
  Clock,
  Printer,
  AlertTriangle,
  Stethoscope,
  Building2,
  PhoneCall,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function ReceptionDashboardPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<any>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const [regForm, setRegForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    gender: "MALE",
    dateOfBirth: "1990-01-01",
    nationalIdNumber: "",
    bloodGroup: "B+",
    city: "New Delhi",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [patRes, aptRes] = await Promise.all([
        api.get(`/patients${searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ""}`),
        api.get("/appointments"),
      ]);
      setPatients(patRes.data || []);
      setAppointments(aptRes.data || []);
    } catch (e) {
      console.error("Error loading reception data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [searchQuery]);

  const handleRegisterPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setDuplicateWarning(null);
    setSuccessMessage("");

    try {
      const res = await api.post("/patients", regForm);
      setSuccessMessage(`New Patient registered successfully! UHID: ${res.data.uhid}`);
      setShowRegisterModal(false);
      setRegForm({
        fullName: "",
        phone: "",
        email: "",
        gender: "MALE",
        dateOfBirth: "1990-01-01",
        nationalIdNumber: "",
        bloodGroup: "B+",
        city: "New Delhi",
      });
      loadData();
    } catch (err: any) {
      if (err.response?.status === 409) {
        setDuplicateWarning(err.response.data);
      } else {
        alert(err.response?.data?.error || "Registration failed");
      }
    }
  };

  const handleCheckIn = async (appointmentId: string) => {
    try {
      await api.put(`/appointments/${appointmentId}`, { status: "CHECKED_IN" });
      setSuccessMessage("Patient successfully checked in and queued for consultation!");
      loadData();
    } catch (e: any) {
      alert("Failed to check in patient");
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
                Reception & Patient Registration Desk
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                FRONT DESK
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Patient UHID Generation, Poka-Yoke Duplicate Detection, Check-in & Queue Management
            </p>
          </div>

          <button
            onClick={() => setShowRegisterModal(true)}
            className="px-5 py-2.5 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-blue-700/20 active:scale-95 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register Walk-in Patient</span>
          </button>
        </div>

        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}

        {/* 1. TODAY'S OPD QUEUE & CHECK-IN */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-[#102A43] font-display flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#00A6A6]" />
              <span>Today&apos;s OPD Arrivals & Check-in Queue ({appointments.length})</span>
            </h3>
            <span className="text-xs text-slate-400">Real-time room allocation</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="p-3">Appointment #</th>
                  <th className="p-3">Patient Name & UHID</th>
                  <th className="p-3">Consulting Doctor</th>
                  <th className="p-3">Slot Time</th>
                  <th className="p-3">Current Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.slice(0, 8).map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3 font-bold text-[#0056B3]">{apt.appointmentNumber}</td>
                    <td className="p-3">
                      <span className="font-bold text-[#102A43] block">{apt.patient?.fullName}</span>
                      <span className="text-[11px] text-slate-400 font-mono">{apt.patient?.uhid}</span>
                    </td>
                    <td className="p-3">
                      <span className="font-semibold text-slate-800 block">{apt.doctor?.fullName}</span>
                      <span className="text-[11px] text-slate-500">{apt.department?.name}</span>
                    </td>
                    <td className="p-3 font-bold text-slate-700">{apt.timeSlot}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        apt.status === "CHECKED_IN"
                          ? "bg-purple-100 text-purple-800"
                          : apt.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-blue-100 text-[#0056B3]"
                      }`}>
                        {apt.status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      {apt.status === "CONFIRMED" && (
                        <button
                          onClick={() => handleCheckIn(apt.id)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm"
                        >
                          Check In
                        </button>
                      )}
                      <button
                        onClick={() => window.print()}
                        className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50"
                      >
                        Pass
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. PATIENT DIRECTORY & UHID LOOKUP */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#102A43] font-display">
                Registered Patients Master Index ({patients.length})
              </h3>
              <p className="text-xs text-slate-500">Search by UHID, Mobile Phone, or Aadhaar/National ID</p>
            </div>

            <div className="w-full sm:w-72 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search UHID / Name / Mobile..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="p-3">UHID</th>
                  <th className="p-3">Patient Name</th>
                  <th className="p-3">Gender / DOB</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Blood Group</th>
                  <th className="p-3">City / Address</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.slice(0, 10).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="p-3 font-mono font-bold text-[#0056B3]">{p.uhid}</td>
                    <td className="p-3 font-bold text-[#102A43]">{p.fullName}</td>
                    <td className="p-3 text-slate-500">{p.gender} | {p.dateOfBirth}</td>
                    <td className="p-3 font-semibold text-slate-700">{p.phone}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-rose-50 text-rose-700 font-bold rounded">
                        {p.bloodGroup || "O+"}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{p.city || "New Delhi"}</td>
                    <td className="p-3 text-right">
                      <Link
                        href={`/book-appointment?patientId=${p.id}`}
                        className="px-3 py-1 bg-blue-50 text-[#0056B3] hover:bg-blue-100 rounded-lg text-xs font-bold"
                      >
                        Book Visit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* REGISTRATION MODAL WITH DUPLICATE DETECTION */}
        {showRegisterModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full border border-slate-200 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-bold text-[#102A43] font-display">
                  Register New Patient (UHID Creation)
                </h3>
                <button
                  onClick={() => setShowRegisterModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              {duplicateWarning && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-2">
                  <div className="flex items-center gap-2 text-amber-800 font-bold">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Duplicate Patient Record Warning</span>
                  </div>
                  <p className="text-amber-700">
                    A patient with identical credentials already exists: <strong>{duplicateWarning.existingPatient?.fullName}</strong> (UHID: <strong>{duplicateWarning.existingPatient?.uhid}</strong>).
                  </p>
                </div>
              )}

              <form onSubmit={handleRegisterPatient} className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      placeholder="e.g. Ramesh Chandra"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Mobile Phone *</label>
                    <input
                      type="tel"
                      required
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      placeholder="+91-98110-00000"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={regForm.dateOfBirth}
                      onChange={(e) => setRegForm({ ...regForm, dateOfBirth: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Gender</label>
                    <select
                      value={regForm.gender}
                      onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">National ID / Aadhaar</label>
                    <input
                      type="text"
                      value={regForm.nationalIdNumber}
                      onChange={(e) => setRegForm({ ...regForm, nationalIdNumber: e.target.value })}
                      placeholder="1234-5678-9012"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Blood Group</label>
                    <select
                      value={regForm.bloodGroup}
                      onChange={(e) => setRegForm({ ...regForm, bloodGroup: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    >
                      <option value="A+">A+</option>
                      <option value="B+">B+</option>
                      <option value="O+">O+</option>
                      <option value="AB+">AB+</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRegisterModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase shadow-md shadow-blue-700/20"
                  >
                    Create UHID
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

