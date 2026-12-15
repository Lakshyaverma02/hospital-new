"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarCheck,
  Clock,
  UserCheck,
  Play,
  CheckCircle,
  XCircle,
  Plus,
  AlertCircle,
  Filter,
  X,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { Appointment, Doctor, Department, Patient } from "@/types";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [booking, setBooking] = useState(false);

  // New Booking State
  const [formData, setFormData] = useState({
    patient_id: "",
    doctor_id: "",
    department_id: "",
    scheduled_date: new Date().toISOString().split("T")[0],
    time_slot: "10:00",
    reason_for_visit: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [aptsRes, docsRes, deptsRes, patsRes] = await Promise.all([
        api.get("/appointments"),
        api.get("/doctors"),
        api.get("/departments"),
        api.get("/patients"),
      ]);
      setAppointments(aptsRes.data || []);
      setDoctors(docsRes.data || []);
      setDepartments(deptsRes.data || []);
      setPatients(patsRes.data || []);
    } catch (err) {
      console.error("Failed to load appointments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update Status Transition & Precision Waiting Time
  const handleStatusChange = async (appointmentId: string, newStatus: string) => {
    try {
      await api.patch(`/appointments/${appointmentId}/status`, {
        status: newStatus,
      });
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Status transition failed.");
    }
  };

  // Book Appointment with Concurrency Double-Booking Protection
  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError("");
    setBooking(true);

    try {
      await api.post("/appointments", formData);
      setShowBookModal(false);
      setFormData({
        patient_id: "",
        doctor_id: "",
        department_id: "",
        scheduled_date: new Date().toISOString().split("T")[0],
        time_slot: "10:00",
        reason_for_visit: "",
      });
      fetchData();
    } catch (err: any) {
      setBookingError(
        err.response?.data?.detail || "Double-booking or slot conflict detected."
      );
    } finally {
      setBooking(false);
    }
  };

  return (
    <AppShell>
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Clinical Consultation Schedule
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time OPD queue management with automated waiting time tracking (TQM CTQ).
          </p>
        </div>

        <button
          onClick={() => {
            setBookingError("");
            setShowBookModal(true);
          }}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-sm shadow-teal-600/20"
        >
          <Plus className="w-4 h-4" />
          Schedule Consultation Slot
        </button>
      </div>

      {/* Appointments Operational Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">APT Ref</th>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Attending Doctor</th>
                <th className="px-6 py-4">Date & Slot</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Wait Time</th>
                <th className="px-6 py-4 text-right">Workflow Transition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-teal-500 mb-2" />
                    Loading consultation schedule...
                  </td>
                </tr>
              ) : appointments.length > 0 ? (
                appointments.map((apt) => (
                  <tr
                    key={apt.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-6 py-4 font-mono font-bold text-xs text-teal-600 dark:text-teal-400">
                      {apt.appointment_number}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {apt.patient ? `${apt.patient.first_name} ${apt.patient.last_name}` : "Patient"}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {apt.patient?.patient_id} • {apt.patient?.phone}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {apt.doctor?.user?.full_name || "Doctor"}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {apt.department?.name || "Specialist"}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold">
                      <div>{apt.scheduled_date}</div>
                      <div className="text-teal-600 dark:text-teal-400 text-[11px]">
                        Slot: {apt.time_slot}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          apt.status === "COMPLETED"
                            ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 border-emerald-200"
                            : apt.status === "IN_CONSULTATION"
                            ? "bg-blue-50 dark:bg-blue-950/60 text-blue-600 border-blue-200 animate-pulse"
                            : apt.status === "CHECKED_IN"
                            ? "bg-amber-50 dark:bg-amber-950/60 text-amber-600 border-amber-200"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200"
                        }`}
                      >
                        {apt.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      {apt.waiting_time_minutes > 0 ? (
                        <span className="font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {apt.waiting_time_minutes} mins
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">In Queue</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {apt.status === "SCHEDULED" && (
                          <button
                            onClick={() => handleStatusChange(apt.id, "CHECKED_IN")}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold text-[11px] hover:bg-amber-100 border border-amber-200 dark:border-amber-800 transition-colors flex items-center gap-1"
                          >
                            <UserCheck className="w-3 h-3" />
                            Check In
                          </button>
                        )}
                        {apt.status === "CHECKED_IN" && (
                          <button
                            onClick={() => handleStatusChange(apt.id, "IN_CONSULTATION")}
                            className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold text-[11px] hover:bg-blue-100 border border-blue-200 dark:border-blue-800 transition-colors flex items-center gap-1"
                          >
                            <Play className="w-3 h-3" />
                            Start Consultation
                          </button>
                        )}
                        {apt.status === "IN_CONSULTATION" && (
                          <button
                            onClick={() => handleStatusChange(apt.id, "COMPLETED")}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 transition-colors flex items-center gap-1"
                          >
                            <CheckCircle className="w-3 h-3" />
                            Complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-xs">
                    No consultations scheduled.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Modal with Double-Booking Prevention */}
      {showBookModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Book Specialist Consultation
                </h3>
                <p className="text-xs text-slate-500">
                  Locks slot concurrency to eliminate doctor double-booking.
                </p>
              </div>
              <button
                onClick={() => setShowBookModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center gap-2 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{bookingError}</span>
              </div>
            )}

            <form onSubmit={handleBookSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Registered Patient *
                </label>
                <select
                  required
                  value={formData.patient_id}
                  onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                >
                  <option value="">Choose patient...</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.patient_id} - {p.first_name} {p.last_name} ({p.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Department *
                  </label>
                  <select
                    required
                    value={formData.department_id}
                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    <option value="">Choose department...</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Attending Physician *
                  </label>
                  <select
                    required
                    value={formData.doctor_id}
                    onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    <option value="">Choose physician...</option>
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.user?.full_name || "Physician"} ({doc.specialization})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Scheduled Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.scheduled_date}
                    onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Time Slot *
                  </label>
                  <select
                    required
                    value={formData.time_slot}
                    onChange={(e) => setFormData({ ...formData, time_slot: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none font-mono"
                  >
                    <option value="09:00">09:00 AM</option>
                    <option value="09:30">09:30 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="10:30">10:30 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="11:30">11:30 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="14:00">02:00 PM</option>
                    <option value="14:30">02:30 PM</option>
                    <option value="15:00">03:00 PM</option>
                    <option value="15:30">03:30 PM</option>
                    <option value="16:00">04:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Visit / Primary Symptoms
                </label>
                <textarea
                  rows={2}
                  value={formData.reason_for_visit}
                  onChange={(e) => setFormData({ ...formData, reason_for_visit: e.target.value })}
                  placeholder="e.g. Chest pain on exertion, follow-up on hypertension..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={booking}
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                >
                  {booking ? "Checking Conflict & Booking..." : "Confirm Booking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
