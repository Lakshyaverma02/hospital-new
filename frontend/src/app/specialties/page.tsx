"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  HeartPulse,
  Brain,
  Bone,
  Apple,
  Baby,
  Wind,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Stethoscope,
  CheckCircle2,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";
import { api } from "@/lib/api";

export default function SpecialtiesPage() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDepts() {
      try {
        setLoading(true);
        const res = await api.get("/departments");
        setDepartments(res.data || []);
      } catch (e) {
        console.error("Failed to load departments", e);
      } finally {
        setLoading(false);
      }
    }
    loadDepts();
  }, []);

  const getIcon = (name: string) => {
    if (name.includes("Cardio")) return HeartPulse;
    if (name.includes("Onco")) return Activity;
    if (name.includes("Ortho")) return Bone;
    if (name.includes("Neuro")) return Brain;
    if (name.includes("Gastro")) return Apple;
    if (name.includes("Paed")) return Baby;
    if (name.includes("Pulmo")) return Wind;
    return Stethoscope;
  };

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      <section className="bg-gradient-to-r from-[#102A43] via-[#0056B3] to-[#004494] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Advanced Tertiary & Quaternary Healthcare
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-display text-white">
            Centers of Clinical Excellence
          </h1>
          <p className="text-blue-100 text-sm sm:text-base max-w-2xl leading-relaxed">
            Our multispecialty institutes combine world-renowned medical chairs, multidisciplinary tumor boards, and advanced robotic surgical suites.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-[#0056B3] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Loading clinical departments...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {departments.map((dept) => {
              const Icon = getIcon(dept.name);
              return (
                <div
                  key={dept.id}
                  className="bg-white rounded-3xl p-7 border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0056B3] flex items-center justify-center mb-5 shadow-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#102A43] font-display">{dept.name}</h3>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                      {dept.description || "State-of-the-art diagnostic and clinical interventions delivered by senior consultants and specialized nursing care."}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-[#0056B3] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{dept._count?.doctors || 3}+ Senior Consultants on Staff</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      href={`/doctors?departmentId=${dept.id}`}
                      className="text-xs font-bold text-[#0056B3] hover:underline flex items-center gap-1"
                    >
                      <span>Consult Specialists</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href={`/book-appointment?specialty=${dept.id}`}
                      className="px-3.5 py-2 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                    >
                      Book Slot
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AIChatWidget />
      <PublicFooter />
    </div>
  );
}

