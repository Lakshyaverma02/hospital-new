"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Activity,
  Calendar,
  Stethoscope,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Award,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";
import { api } from "@/lib/api";

export default function SpecialtyDetailPage() {
  const params = useParams();
  const [doctors, setDoctors] = useState<any[]>([]);

  useEffect(() => {
    async function loadSpecialtyDoctors() {
      try {
        const res = await api.get("/doctors");
        setDoctors(res.data || []);
      } catch (e) {
        console.error("Failed to load specialty doctors", e);
      }
    }
    loadSpecialtyDoctors();
  }, []);

  const title = String(params.slug || "Specialty").replace(/-/g, " ").toUpperCase();

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      <section className="bg-gradient-to-r from-[#102A43] via-[#0056B3] to-[#004494] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Center of Clinical Excellence
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-display text-white">
            {title}
          </h1>
          <p className="text-blue-100 text-sm max-w-2xl">
            Comprehensive diagnostic, interventional, surgical, and post-operative rehabilitative care.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
          <h2 className="text-xl font-bold text-[#102A43] font-display">Specialist Faculty</h2>
          <Link href="/doctors" className="text-xs font-bold text-[#0056B3] hover:underline flex items-center gap-1">
            <span>View All Doctors</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.slice(0, 6).map((doc) => (
            <div key={doc.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-[#102A43]">{doc.fullName}</h3>
                <p className="text-xs font-semibold text-[#0056B3] mt-0.5">{doc.specialization}</p>
                <p className="text-xs text-slate-500 mt-2">{doc.qualification}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-black text-[#102A43]">₹{doc.consultationFee}</span>
                <Link
                  href={`/book-appointment?doctorId=${doc.id}`}
                  className="px-3.5 py-1.5 bg-[#0056B3] text-white rounded-lg text-xs font-bold shadow-sm"
                >
                  Book Slot
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <AIChatWidget />
      <PublicFooter />
    </div>
  );
}

