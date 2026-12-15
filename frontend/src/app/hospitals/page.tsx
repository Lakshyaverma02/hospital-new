"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  MapPin,
  PhoneCall,
  Bed,
  ShieldCheck,
  Calendar,
  ArrowRight,
  Clock,
  Award,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";
import { api } from "@/lib/api";

export default function HospitalsNetworkPage() {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHospitals() {
      try {
        setLoading(true);
        const res = await api.get("/hospitals");
        if (res.data && res.data.length > 0) {
          setBranches(res.data[0]?.branches || []);
        }
      } catch (e) {
        console.error("Failed to load hospitals", e);
      } finally {
        setLoading(false);
      }
    }
    loadHospitals();
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      <section className="bg-gradient-to-r from-[#102A43] via-[#0056B3] to-[#004494] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Regional Healthcare Delivery Grid
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-display text-white">
            Our Hospitals & Centers
          </h1>
          <p className="text-blue-100 text-sm sm:text-base max-w-2xl leading-relaxed">
            Multispecialty tertiary care institutes located strategically across Delhi NCR, Punjab, and Uttarakhand with 24/7 Level-1 trauma resuscitations.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-[#0056B3] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Loading hospital branches...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {branches.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-8 border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#00A6A6] block mb-1">
                        {b.city}, {b.state}
                      </span>
                      <h3 className="text-xl font-bold text-[#102A43] font-display">{b.name}</h3>
                    </div>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold shrink-0">
                      {b.totalBeds} Beds
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 flex items-start gap-2 mb-3">
                    <MapPin className="w-4 h-4 text-[#00A6A6] shrink-0 mt-0.5" />
                    <span>{b.address}</span>
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Hospital Phone</span>
                      <a href={`tel:${b.phone}`} className="font-semibold text-slate-700 hover:underline">
                        {b.phone}
                      </a>
                    </div>
                    <div>
                      <span className="text-[10px] text-rose-500 uppercase font-bold block">Emergency Hotline</span>
                      <a href="tel:1066" className="font-bold text-rose-600 hover:underline">
                        {b.emergencyPhone || "1066"}
                      </a>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-medium">
                      ✓ 24x7 Emergency Trauma
                    </span>
                    <span className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-medium">
                      ✓ NABH Accredited
                    </span>
                    <span className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-medium">
                      ✓ Robotic Surgery Suites
                    </span>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href={`/hospitals/${b.id}`}
                    className="text-xs font-bold text-[#0056B3] hover:underline flex items-center gap-1"
                  >
                    <span>View Hospital Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <Link
                    href={`/book-appointment?location=${b.id}`}
                    className="px-4 py-2 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold shadow-md shadow-blue-700/20 transition-all"
                  >
                    Book at this Branch
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AIChatWidget />
      <PublicFooter />
    </div>
  );
}

