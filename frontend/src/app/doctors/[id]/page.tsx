"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Stethoscope,
  Calendar,
  Clock,
  Star,
  MapPin,
  Award,
  Globe,
  CheckCircle2,
  ArrowLeft,
  Building2,
  PhoneCall,
  ShieldCheck,
  Share2,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";
import { api } from "@/lib/api";

export default function DoctorProfilePage() {
  const params = useParams();
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDoctor() {
      try {
        setLoading(true);
        const res = await api.get(`/doctors/${params.id}`);
        setDoctor(res.data);
      } catch (err) {
        console.error("Failed to load doctor profile", err);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) {
      loadDoctor();
    }
  }, [params.id]);

  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F9FC]">
        <PublicNavbar />
        <div className="py-24 text-center">
          <div className="w-8 h-8 border-4 border-[#0056B3] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500 font-semibold">Loading doctor clinical dossier...</p>
        </div>
        <PublicFooter />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-[#F5F9FC]">
        <PublicNavbar />
        <div className="max-w-xl mx-auto py-24 text-center px-4 space-y-4">
          <Stethoscope className="w-12 h-12 text-slate-400 mx-auto" />
          <h2 className="text-xl font-bold text-slate-800">Doctor Profile Not Found</h2>
          <p className="text-xs text-slate-500">The requested doctor record does not exist or has been updated.</p>
          <Link href="/doctors" className="px-4 py-2 bg-[#0056B3] text-white rounded-lg text-xs font-bold inline-block">
            Back to Doctor Directory
          </Link>
        </div>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#0056B3]">Home</Link>
          <span>/</span>
          <Link href="/doctors" className="hover:text-[#0056B3]">Doctors</Link>
          <span>/</span>
          <span className="text-slate-800 font-bold">{doctor.fullName}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Dossier Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header Hero Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-6 items-start">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-tr from-[#0056B3] to-[#00A6A6] text-white flex items-center justify-center font-black text-4xl shadow-xl shrink-0">
                {doctor.fullName.replace("Dr. ", "").charAt(0)}
              </div>

              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-[#102A43] font-display">
                    {doctor.fullName}
                  </h1>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0056B3] border border-blue-200">
                    NMC / DMC: {doctor.registrationNumber}
                  </span>
                </div>

                <p className="text-sm font-bold text-[#0056B3]">{doctor.specialization}</p>
                <p className="text-xs text-slate-600 font-medium">{doctor.qualification}</p>

                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#00A6A6]" />
                    <span>{doctor.experienceYears}+ Years Experience</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#00A6A6]" />
                    <span>{doctor.branch?.name}</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-600 font-bold">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>{doctor.rating} ({doctor.totalReviews} Reviews)</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Biography & Clinical Focus */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-[#102A43] uppercase tracking-wider font-display border-b border-slate-100 pb-3">
                Professional Biography & Expertise
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {doctor.biography || `${doctor.fullName} is a distinguished specialist with over ${doctor.experienceYears} years of medical experience in ${doctor.specialization}. Dedicated to clinical excellence, evidence-based therapies, and compassionate patient-centered healthcare delivery at MediCore Max Super Speciality Hospitals.`}
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
                <Globe className="w-4 h-4 text-[#00A6A6]" />
                <span>Languages Spoken: <strong className="text-slate-700">{doctor.languagesSpoken || "English, Hindi"}</strong></span>
              </div>
            </div>

            {/* Weekly OPD Consultation Schedule */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-[#102A43] uppercase tracking-wider font-display border-b border-slate-100 pb-3 flex items-center justify-between">
                <span>Weekly OPD Consultation Timetable</span>
                <span className="text-xs font-normal text-slate-400">15-minute slot intervals</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {doctor.schedules && doctor.schedules.length > 0 ? (
                  doctor.schedules.map((sch: any) => (
                    <div
                      key={sch.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <span className="font-bold text-[#102A43]">{daysOfWeek[sch.dayOfWeek]}</span>
                      <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {sch.startTime} - {sch.endTime}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 col-span-2">Regular OPD hours: Monday through Saturday, 09:00 AM - 05:00 PM.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Instant Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-blue-100 shadow-xl sticky top-28 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Outpatient Consultation Fee
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-black text-[#102A43] font-display">
                    ₹{doctor.consultationFee}
                  </span>
                  <span className="text-xs text-emerald-600 font-semibold">Inclusive of GST</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Hospital facility charges & basic vitals check included.</p>
              </div>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Instant slot confirmation via SMS & Email</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Zero cancellation fees up to 4 hours prior</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Available for In-Person or Video Consultation</span>
                </div>
              </div>

              <Link
                href={`/book-appointment?doctorId=${doctor.id}`}
                className="w-full py-4 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider block text-center shadow-lg shadow-blue-700/25 active:scale-95 transition-all"
              >
                Proceed to Book Appointment
              </Link>

              <div className="pt-4 border-t border-slate-100 text-center">
                <a
                  href="tel:1066"
                  className="text-xs text-rose-600 font-bold hover:underline flex items-center justify-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Hospital Desk: 1066</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AIChatWidget />
      <PublicFooter />
    </div>
  );
}

