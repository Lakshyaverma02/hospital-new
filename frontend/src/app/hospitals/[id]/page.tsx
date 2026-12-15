"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Building2,
  MapPin,
  PhoneCall,
  Bed,
  Calendar,
  Stethoscope,
  ShieldCheck,
  Award,
  ArrowRight,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";
import { api } from "@/lib/api";

export default function HospitalBranchDetailPage() {
  const params = useParams();
  const [branch, setBranch] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBranch() {
      try {
        setLoading(true);
        const res = await api.get("/hospitals");
        const allBranches = res.data?.[0]?.branches || [];
        const found = allBranches.find((b: any) => b.id === params.id || b.code === params.id);
        setBranch(found || allBranches[0]);
      } catch (e) {
        console.error("Failed to load branch details", e);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) loadBranch();
  }, [params.id]);

  if (!branch && !loading) {
    return (
      <div className="min-h-screen bg-[#F5F9FC]">
        <PublicNavbar />
        <div className="py-24 text-center">
          <p className="text-xs text-slate-500">Hospital branch record not found.</p>
        </div>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      <section className="bg-gradient-to-r from-[#102A43] via-[#0056B3] to-[#004494] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
            MediCore Max Super Speciality Hospital
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-display text-white">
            {branch?.name}
          </h1>
          <p className="text-blue-100 text-sm max-w-2xl flex items-center gap-2">
            <MapPin className="w-4 h-4 text-teal-300 shrink-0" />
            <span>{branch?.address}</span>
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-xl font-bold text-[#102A43] font-display">Hospital Overview & Facilities</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {branch?.name} is a state-of-the-art tertiary healthcare facility equipped with {branch?.totalBeds} inpatient beds, dedicated intensive care units (ICU, CCU, NICU), advanced robotic surgery theatres, and 24x7 acute trauma emergency care.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                <div className="p-4 bg-slate-50 rounded-xl text-center">
                  <span className="block text-xl font-bold text-[#0056B3]">{branch?.totalBeds}</span>
                  <span className="text-xs text-slate-500">Inpatient Beds</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl text-center">
                  <span className="block text-xl font-bold text-[#00A6A6]">24x7</span>
                  <span className="text-xs text-slate-500">Emergency & Ambulance</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl text-center">
                  <span className="block text-xl font-bold text-emerald-600">NABH</span>
                  <span className="text-xs text-slate-500">Accredited Quality</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-lg space-y-4 sticky top-28">
              <h3 className="text-base font-bold text-[#102A43] font-display">Hospital Helpline</h3>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400 block font-bold text-[10px] uppercase">OPD Appointment Desk</span>
                  <span className="font-bold text-slate-700">{branch?.phone}</span>
                </div>
                <div>
                  <span className="text-rose-500 block font-bold text-[10px] uppercase">Emergency & Trauma 24/7</span>
                  <span className="font-black text-rose-600 text-sm">{branch?.emergencyPhone || "1066"}</span>
                </div>
              </div>

              <Link
                href={`/book-appointment?location=${branch?.id}`}
                className="w-full py-3.5 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider block text-center shadow-md shadow-blue-700/20"
              >
                Book OPD Appointment Here
              </Link>
            </div>
          </div>
        </div>
      </div>

      <AIChatWidget />
      <PublicFooter />
    </div>
  );
}

