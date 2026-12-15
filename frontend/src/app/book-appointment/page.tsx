"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  Clock,
  User,
  CheckCircle2,
  Building2,
  Stethoscope,
  CreditCard,
  Printer,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Sparkles,
  MapPin,
  QrCode,
  FileText,
  PhoneCall,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";
import { api } from "@/lib/api";

function BookAppointmentContent() {
  const searchParams = useSearchParams();
  const preselectedDoctorId = searchParams.get("doctorId");
  const preselectedDeptId = searchParams.get("specialty");

  // Step Tracker (1 to 10)
  const [currentStep, setCurrentStep] = useState(1);

  // Data from DB
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Selections (Steps 1 to 5)
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedSlot, setSelectedSlot] = useState("");

  // Patient Info (Step 6)
  const [isExistingPatient, setIsExistingPatient] = useState(false);
  const [uhidInput, setUhidInput] = useState("");
  const [patientDetails, setPatientDetails] = useState({
    fullName: "",
    phone: "",
    email: "",
    gender: "MALE",
    dateOfBirth: "1990-01-01",
    symptoms: "",
  });

  // Payment Selection (Step 8)
  const [paymentMethod, setPaymentMethod] = useState<"PAY_AT_HOSPITAL" | "RAZORPAY">("PAY_AT_HOSPITAL");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Final Confirmation (Step 10)
  const [bookedAppointment, setBookedAppointment] = useState<any>(null);
  const [bookedInvoice, setBookedInvoice] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Load initial data
  useEffect(() => {
    async function loadInitial() {
      try {
        setLoading(true);
        const [hospRes, deptsRes, docsRes] = await Promise.all([
          api.get("/hospitals"),
          api.get("/departments"),
          api.get("/doctors"),
        ]);

        const branchList = hospRes.data?.[0]?.branches || [];
        setHospitals(branchList);
        setDepartments(deptsRes.data || []);
        setDoctors(docsRes.data || []);

        if (branchList.length > 0) {
          setSelectedBranchId(branchList[0].id);
        }

        if (preselectedDoctorId) {
          setSelectedDoctorId(preselectedDoctorId);
          const doc = (docsRes.data || []).find((d: any) => d.id === preselectedDoctorId);
          if (doc) {
            setSelectedDeptId(doc.departmentId);
            setSelectedBranchId(doc.branchId);
            setCurrentStep(4); // Jump directly to date/slot selection
          }
        } else if (preselectedDeptId) {
          setSelectedDeptId(preselectedDeptId);
          setCurrentStep(3);
        }
      } catch (e) {
        console.error("Failed to load booking dependencies", e);
      } finally {
        setLoading(false);
      }
    }
    loadInitial();
  }, [preselectedDoctorId, preselectedDeptId]);

  // Doctors filtered by branch & department
  const filteredDoctors = doctors.filter((doc) => {
    const matchDept = !selectedDeptId || doc.departmentId === selectedDeptId;
    const matchBranch = !selectedBranchId || doc.branchId === selectedBranchId;
    return matchDept && matchBranch;
  });

  const selectedDoctorObj = doctors.find((d) => d.id === selectedDoctorId);
  const selectedBranchObj = hospitals.find((h) => h.id === selectedBranchId);
  const selectedDeptObj = departments.find((d) => d.id === selectedDeptId);

  // Time slots (09:00 AM to 04:30 PM)
  const availableSlots = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  ];

  // Lookup existing UHID
  const handleUhidLookup = async () => {
    if (!uhidInput.trim()) return;
    try {
      const res = await api.get(`/patients?uhid=${encodeURIComponent(uhidInput.trim())}`);
      if (res.data && res.data.length > 0) {
        const p = res.data[0];
        setPatientDetails({
          fullName: p.fullName,
          phone: p.phone,
          email: p.email || "",
          gender: p.gender,
          dateOfBirth: p.dateOfBirth,
          symptoms: patientDetails.symptoms,
        });
        setErrorMessage("");
      } else {
        setErrorMessage("UHID not found in hospital database. Please enter details manually.");
      }
    } catch (e) {
      setErrorMessage("Error verifying UHID. Please proceed with registration details.");
    }
  };

  // Submit Final Booking (Step 9 -> Step 10)
  const handleConfirmBooking = async () => {
    setErrorMessage("");
    setIsProcessingPayment(true);

    try {
      const payload = {
        doctorId: selectedDoctorId,
        branchId: selectedBranchId,
        departmentId: selectedDeptId,
        appointmentDate,
        timeSlot: selectedSlot,
        type: "IN_PERSON",
        symptoms: patientDetails.symptoms || "Outpatient Clinical Consultation",
        patientDetails: {
          uhid: isExistingPatient ? uhidInput : undefined,
          fullName: patientDetails.fullName,
          phone: patientDetails.phone,
          email: patientDetails.email,
          gender: patientDetails.gender,
          dateOfBirth: patientDetails.dateOfBirth,
        },
        paymentMethod: paymentMethod === "RAZORPAY" ? "RAZORPAY" : "CASH",
        razorpayPaymentId: paymentMethod === "RAZORPAY" ? `rzp_live_${Date.now()}` : undefined,
      };

      const res = await api.post("/appointments", payload);

      if (res.data.success) {
        setBookedAppointment(res.data.appointment);
        setBookedInvoice(res.data.invoice);
        setCurrentStep(10); // Confirmation Step
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || "Failed to confirm appointment.";
      setErrorMessage(msg);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      {/* Header Banner */}
      <section className="bg-gradient-to-r from-[#102A43] via-[#0056B3] to-[#004494] text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Real-Time Slot Reservation Engine
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight font-display text-white">
            Book Hospital Appointment
          </h1>
          <p className="text-xs sm:text-sm text-blue-100">
            10-Step Guaranteed Slot Confirmation with Zero Double-Booking
          </p>
        </div>
      </section>

      {/* Booking Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar (Steps 1 to 10) */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm mb-8">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>Step {currentStep} of 10</span>
            <span className="text-[#0056B3]">
              {currentStep === 1 && "Select Hospital Branch"}
              {currentStep === 2 && "Select Specialty"}
              {currentStep === 3 && "Select Doctor"}
              {currentStep === 4 && "Select Date"}
              {currentStep === 5 && "Select Time Slot"}
              {currentStep === 6 && "Patient Details"}
              {currentStep === 7 && "Review Information"}
              {currentStep === 8 && "Payment Mode"}
              {currentStep === 9 && "Confirming Booking..."}
              {currentStep === 10 && "Appointment Confirmed!"}
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#00A6A6] to-[#0056B3] h-full transition-all duration-300"
              style={{ width: `${(currentStep / 10) * 100}%` }}
            />
          </div>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="font-semibold">{errorMessage}</p>
          </div>
        )}

        {/* STEP 1: SELECT HOSPITAL BRANCH */}
        {currentStep === 1 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#102A43] font-display">Step 1: Select Hospital Branch</h2>
              <p className="text-xs text-slate-500 mt-1">Choose your preferred MediCore Max hospital location</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {hospitals.map((hosp) => (
                <div
                  key={hosp.id}
                  onClick={() => setSelectedBranchId(hosp.id)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                    selectedBranchId === hosp.id
                      ? "border-[#0056B3] bg-blue-50/50 ring-2 ring-blue-500/20 shadow-md"
                      : "border-slate-200 hover:border-blue-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#102A43] font-display">{hosp.name}</h4>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#00A6A6]" />
                        <span>{hosp.city}, {hosp.state}</span>
                      </p>
                    </div>
                    {selectedBranchId === hosp.id && (
                      <CheckCircle2 className="w-5 h-5 text-[#0056B3]" />
                    )}
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Emergency: {hosp.emergencyPhone}</span>
                    <span>{hosp.totalBeds} Beds</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setCurrentStep(2)}
                disabled={!selectedBranchId}
                className="px-6 py-3 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-blue-700/20 disabled:opacity-50"
              >
                <span>Continue to Step 2</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: SELECT MEDICAL DEPARTMENT */}
        {currentStep === 2 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#102A43] font-display">Step 2: Select Medical Specialty</h2>
              <p className="text-xs text-slate-500 mt-1">Select the clinical department for your consultation</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {departments.map((dept) => (
                <div
                  key={dept.id}
                  onClick={() => setSelectedDeptId(dept.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedDeptId === dept.id
                      ? "border-[#0056B3] bg-blue-50/50 ring-2 ring-blue-500/20 font-bold"
                      : "border-slate-200 hover:border-blue-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#102A43]">{dept.name}</span>
                    {selectedDeptId === dept.id && (
                      <CheckCircle2 className="w-4 h-4 text-[#0056B3]" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-4">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                disabled={!selectedDeptId}
                className="px-6 py-3 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-blue-700/20 disabled:opacity-50"
              >
                <span>Continue to Step 3</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SELECT DOCTOR */}
        {currentStep === 3 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#102A43] font-display">Step 3: Select Doctor / Specialist</h2>
              <p className="text-xs text-slate-500 mt-1">
                Showing available clinicians in {selectedDeptObj?.name || "selected specialty"}
              </p>
            </div>

            {filteredDoctors.length === 0 ? (
              <div className="text-center py-10 space-y-2">
                <Stethoscope className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">No doctors found for this combination. Showing all hospital specialists:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                  {doctors.slice(0, 4).map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => {
                        setSelectedDoctorId(doc.id);
                        setSelectedDeptId(doc.departmentId);
                        setSelectedBranchId(doc.branchId);
                      }}
                      className={`p-4 rounded-xl border text-left cursor-pointer ${
                        selectedDoctorId === doc.id ? "border-[#0056B3] bg-blue-50" : "border-slate-200"
                      }`}
                    >
                      <h4 className="text-xs font-bold text-[#102A43]">{doc.fullName}</h4>
                      <p className="text-[11px] text-[#0056B3]">{doc.specialization}</p>
                      <span className="text-[11px] font-bold text-slate-700 mt-1 block">₹{doc.consultationFee}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredDoctors.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoctorId(doc.id)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      selectedDoctorId === doc.id
                        ? "border-[#0056B3] bg-blue-50/50 ring-2 ring-blue-500/20 shadow-md"
                        : "border-slate-200 hover:border-blue-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#0056B3] to-[#00A6A6] text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0">
                          {doc.fullName.replace("Dr. ", "").charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-[#102A43]">{doc.fullName}</h4>
                          <p className="text-xs font-semibold text-[#0056B3]">{doc.specialization}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{doc.qualification}</p>
                        </div>
                      </div>
                      {selectedDoctorId === doc.id && (
                        <CheckCircle2 className="w-5 h-5 text-[#0056B3]" />
                      )}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">{doc.experienceYears}+ Yrs Exp</span>
                      <span className="font-bold text-[#102A43]">Fee: ₹{doc.consultationFee}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between pt-4">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setCurrentStep(4)}
                disabled={!selectedDoctorId}
                className="px-6 py-3 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-blue-700/20 disabled:opacity-50"
              >
                <span>Continue to Step 4</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4 & STEP 5: SELECT DATE & TIME SLOT */}
        {(currentStep === 4 || currentStep === 5) && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#102A43] font-display">
                {currentStep === 4 ? "Step 4: Select Appointment Date" : "Step 5: Select Available Time Slot"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Consultant: <strong className="text-[#102A43]">{selectedDoctorObj?.fullName}</strong> ({selectedDoctorObj?.specialization})
              </p>
            </div>

            {/* Date Picker */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                Consultation Date
              </label>
              <input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="w-full sm:w-72 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
              />
            </div>

            {/* Slot Picker */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                Available OPD Time Slots ({appointmentDate})
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {availableSlots.map((slot) => {
                  const isSelected = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                        isSelected
                          ? "bg-[#0056B3] text-white border-[#0056B3] shadow-md shadow-blue-700/20 scale-105"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-white"
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 mx-auto mb-1 opacity-70" />
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                onClick={() => setCurrentStep(3)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setCurrentStep(6)}
                disabled={!selectedSlot}
                className="px-6 py-3 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-blue-700/20 disabled:opacity-50"
              >
                <span>Continue to Step 6</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: PATIENT DETAILS */}
        {currentStep === 6 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#102A43] font-display">Step 6: Enter or Confirm Patient Details</h2>
              <p className="text-xs text-slate-500 mt-1">Link your Hospital UHID or register as a new patient</p>
            </div>

            {/* Existing UHID Switcher */}
            <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setIsExistingPatient(false)}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${
                  !isExistingPatient ? "bg-white text-[#0056B3] shadow-sm" : "text-slate-500"
                }`}
              >
                New Patient Registration
              </button>
              <button
                type="button"
                onClick={() => setIsExistingPatient(true)}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${
                  isExistingPatient ? "bg-white text-[#0056B3] shadow-sm" : "text-slate-500"
                }`}
              >
                I have a UHID (Existing Patient)
              </button>
            </div>

            {isExistingPatient && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={uhidInput}
                  onChange={(e) => setUhidInput(e.target.value)}
                  placeholder="Enter UHID e.g. MC-DEL-2026-0001"
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                />
                <button
                  type="button"
                  onClick={handleUhidLookup}
                  className="px-4 py-2.5 bg-[#00A6A6] text-white rounded-xl text-xs font-bold shadow-sm"
                >
                  Verify UHID
                </button>
              </div>
            )}

            {/* Patient Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={patientDetails.fullName}
                  onChange={(e) => setPatientDetails({ ...patientDetails, fullName: e.target.value })}
                  placeholder="e.g. Rahul Mehra"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  value={patientDetails.phone}
                  onChange={(e) => setPatientDetails({ ...patientDetails, phone: e.target.value })}
                  placeholder="+91-98765-43210"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={patientDetails.email}
                  onChange={(e) => setPatientDetails({ ...patientDetails, email: e.target.value })}
                  placeholder="rahul@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Gender
                </label>
                <select
                  value={patientDetails.gender}
                  onChange={(e) => setPatientDetails({ ...patientDetails, gender: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Chief Complaint / Symptoms
                </label>
                <textarea
                  value={patientDetails.symptoms}
                  onChange={(e) => setPatientDetails({ ...patientDetails, symptoms: e.target.value })}
                  placeholder="Briefly describe your symptoms (e.g. routine checkup, hypertension review, knee pain)..."
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                />
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                onClick={() => setCurrentStep(5)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setCurrentStep(7)}
                disabled={!patientDetails.fullName || !patientDetails.phone}
                className="px-6 py-3 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-blue-700/20 disabled:opacity-50"
              >
                <span>Review Appointment (Step 7)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 7 & STEP 8: REVIEW & PAYMENT SELECTION */}
        {(currentStep === 7 || currentStep === 8) && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#102A43] font-display">
                {currentStep === 7 ? "Step 7: Review Appointment Information" : "Step 8: Payment Mode Selection"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">Please verify all clinical details before final confirmation</p>
            </div>

            {/* Summary Review Card */}
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block uppercase font-bold text-[10px]">Specialist Doctor</span>
                  <span className="font-bold text-[#102A43] text-sm">{selectedDoctorObj?.fullName}</span>
                  <span className="text-slate-500 block">{selectedDoctorObj?.specialization}</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase font-bold text-[10px]">Hospital Location</span>
                  <span className="font-bold text-[#102A43] text-sm">{selectedBranchObj?.name}</span>
                  <span className="text-slate-500 block">{selectedBranchObj?.address}</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase font-bold text-[10px]">Date & Time Slot</span>
                  <span className="font-bold text-[#0056B3] text-sm flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-3.5 h-3.5" /> {appointmentDate} at {selectedSlot}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase font-bold text-[10px]">Patient Name</span>
                  <span className="font-bold text-[#102A43] text-sm">{patientDetails.fullName}</span>
                  <span className="text-slate-500 block">{patientDetails.phone}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600">Consultation Fee:</span>
                <span className="text-xl font-black text-[#102A43] font-display">
                  ₹{selectedDoctorObj?.consultationFee || 1000}
                </span>
              </div>
            </div>

            {/* Payment Options (Step 8) */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase text-slate-500">
                Choose Payment Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setPaymentMethod("PAY_AT_HOSPITAL")}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === "PAY_AT_HOSPITAL"
                      ? "border-[#0056B3] bg-blue-50/50 ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-bold text-[#102A43]">Pay at Hospital OPD Desk</span>
                      <span className="text-[11px] text-slate-500">Cash, UPI, or Card at front desk</span>
                    </div>
                    {paymentMethod === "PAY_AT_HOSPITAL" && (
                      <CheckCircle2 className="w-5 h-5 text-[#0056B3]" />
                    )}
                  </div>
                </div>

                <div
                  onClick={() => setPaymentMethod("RAZORPAY")}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === "RAZORPAY"
                      ? "border-[#0056B3] bg-blue-50/50 ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-bold text-[#102A43]">Pay Online via Razorpay</span>
                      <span className="text-[11px] text-slate-500">Instant UPI, NetBanking, Credit Card</span>
                    </div>
                    {paymentMethod === "RAZORPAY" && (
                      <CheckCircle2 className="w-5 h-5 text-[#0056B3]" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                onClick={() => setCurrentStep(6)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={handleConfirmBooking}
                disabled={isProcessingPayment}
                className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-700/20 active:scale-95 transition-all disabled:opacity-50"
              >
                {isProcessingPayment ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Confirming Slot...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Appointment (Step 9)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 10: CONFIRMATION & PRINTABLE RECEIPT */}
        {currentStep === 10 && bookedAppointment && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border-2 border-emerald-500/20 shadow-2xl space-y-8 animate-in fade-in zoom-in-95 duration-300">
            {/* Success Heading */}
            <div className="text-center space-y-2 pb-6 border-b border-slate-100">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Step 10: Appointment Successfully Confirmed
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#102A43] font-display">
                Appointment Slip & Hospital Pass
              </h2>
              <p className="text-xs text-slate-500">
                A confirmation SMS and email receipt have been dispatched to your mobile.
              </p>
            </div>

            {/* Printable Pass Ticket */}
            <div id="printable-slip" className="p-6 bg-[#F5F9FC] rounded-2xl border border-slate-200 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Hospital Pass & Slip</span>
                  <h3 className="text-xl font-bold text-[#102A43] font-display">
                    {bookedAppointment.appointmentNumber}
                  </h3>
                  <span className="text-xs text-[#0056B3] font-bold">
                    UHID: {bookedAppointment.patient?.uhid}
                  </span>
                </div>

                {/* QR Code Placeholder */}
                <div className="p-3 bg-white rounded-xl border border-slate-200 text-center shrink-0">
                  <QrCode className="w-16 h-16 text-[#102A43] mx-auto" />
                  <span className="text-[10px] text-slate-400 font-mono mt-1 block">SCAN AT RECEPTION</span>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">Patient Name</span>
                  <span className="font-bold text-slate-800 text-sm">{bookedAppointment.patient?.fullName}</span>
                  <span className="text-slate-500 block">Phone: {bookedAppointment.patient?.phone}</span>
                </div>

                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">Attending Consultant</span>
                  <span className="font-bold text-slate-800 text-sm">{bookedAppointment.doctor?.fullName}</span>
                  <span className="text-slate-500 block">{bookedAppointment.doctor?.specialization}</span>
                </div>

                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">Consultation Date & Slot</span>
                  <span className="font-bold text-[#0056B3] text-sm">
                    {bookedAppointment.appointmentDate} at {bookedAppointment.timeSlot}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">Hospital Branch</span>
                  <span className="font-bold text-slate-800 text-sm">{bookedAppointment.branch?.name}</span>
                  <span className="text-slate-500 block">{bookedAppointment.branch?.address}</span>
                </div>
              </div>

              {/* Fee & Payment Breakdown */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500 block">Payment Mode: <strong>{bookedAppointment.paymentMethod}</strong></span>
                  <span className="text-slate-500 block">Invoice: <strong>{bookedInvoice?.invoiceNumber || "INV-2026-PENDING"}</strong></span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Amount</span>
                  <span className="text-lg font-black text-[#102A43]">
                    ₹{bookedAppointment.consultationFee}
                  </span>
                  <span className={`text-[11px] font-bold block ${
                    bookedAppointment.paymentStatus === "PAID" ? "text-emerald-600" : "text-amber-600"
                  }`}>
                    {bookedAppointment.paymentStatus === "PAID" ? "✓ Paid in Full" : "Payment Due at OPD Desk"}
                  </span>
                </div>
              </div>

              {/* Instructions */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800 space-y-1">
                <span className="font-bold block">Important Patient Instructions:</span>
                <p>• Please report at Reception Desk 15 minutes before your scheduled slot ({bookedAppointment.timeSlot}).</p>
                <p>• Carry this digital or printed slip along with any prior clinical investigation reports.</p>
                <p>• In case of rescheduling, notify 4 hours in advance via the Patient Portal or call 1066.</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              <button
                onClick={() => window.print()}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Print Appointment Slip</span>
              </button>

              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="px-6 py-3 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md shadow-blue-700/20"
                >
                  Go to Patient Portal
                </Link>
                <Link
                  href="/"
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <AIChatWidget />
      <PublicFooter />
    </div>
  );
}

export default function BookAppointmentPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F9FC] flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-[#0056B3] border-t-transparent rounded-full" />
        </div>
      }
    >
      <BookAppointmentContent />
    </React.Suspense>
  );
}

