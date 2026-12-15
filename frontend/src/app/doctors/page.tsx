"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Stethoscope,
  Search,
  Building2,
  Award,
  Clock,
  Star,
  MapPin,
  Calendar,
  Filter,
  CheckCircle2,
  ArrowRight,
  User,
  SlidersHorizontal,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";
import { api } from "@/lib/api";

export default function DoctorsDirectoryPage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [maxFee, setMaxFee] = useState<number>(2500);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [docsRes, deptsRes, hospRes] = await Promise.all([
          api.get("/doctors"),
          api.get("/departments"),
          api.get("/hospitals"),
        ]);
        setDoctors(docsRes.data || []);
        setDepartments(deptsRes.data || []);
        if (hospRes.data?.length > 0) {
          setHospitals(hospRes.data[0]?.branches || []);
        }
      } catch (err) {
        console.error("Error loading doctors directory", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filtered doctors
  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch =
      !search ||
      doc.fullName.toLowerCase().includes(search.toLowerCase()) ||
      doc.specialization.toLowerCase().includes(search.toLowerCase()) ||
      doc.qualification.toLowerCase().includes(search.toLowerCase());

    const matchesDept = !selectedDept || doc.departmentId === selectedDept;
    const matchesBranch = !selectedBranch || doc.branchId === selectedBranch;
    const matchesFee = !maxFee || doc.consultationFee <= maxFee;

    return matchesSearch && matchesDept && matchesBranch && matchesFee;
  });

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      {/* Header Banner */}
      <section className="bg-gradient-to-r from-[#102A43] via-[#0056B3] to-[#004494] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
              Find a Doctor & Book Online OPD Slots
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-display text-white">
              MediCore Max Doctor Directory
            </h1>
            <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
              Consult with India&apos;s foremost clinicians, medical council accredited specialists, and international healthcare leaders across 15+ multispecialty centers.
            </p>
          </div>
        </div>
      </section>

      {/* Main Directory & Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Filters Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm sticky top-28 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-sm font-bold text-[#102A43] flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#0056B3]" />
                  <span>Filter Clinicians</span>
                </span>
                <button
                  onClick={() => {
                    setSearch("");
                    setSelectedDept("");
                    setSelectedBranch("");
                    setMaxFee(2500);
                  }}
                  className="text-[11px] font-semibold text-blue-600 hover:underline"
                >
                  Reset All
                </button>
              </div>

              {/* Search */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                  Search by Doctor Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="e.g. Balbir, Marya, Verma..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                  Medical Department
                </label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                >
                  <option value="">All Specialties ({departments.length})</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Hospital Branch */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                  Hospital Location
                </label>
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                >
                  <option value="">All Locations</option>
                  {hospitals.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name} ({branch.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Fee Range Slider */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span className="uppercase text-slate-500">Max Consultation Fee</span>
                  <span className="text-[#0056B3]">Up to ₹{maxFee}</span>
                </div>
                <input
                  type="range"
                  min="800"
                  max="2500"
                  step="100"
                  value={maxFee}
                  onChange={(e) => setMaxFee(parseInt(e.target.value))}
                  className="w-full accent-[#0056B3]"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>₹800</span>
                  <span>₹2,500</span>
                </div>
              </div>

              {/* Emergency Banner */}
              <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 text-xs space-y-2">
                <span className="font-bold text-rose-800 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-rose-600" />
                  <span>Immediate Trauma Care?</span>
                </span>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  For acute heart attacks, strokes, or trauma, do not wait for OPD slots. Dial 1066.
                </p>
                <a
                  href="tel:1066"
                  className="block text-center py-1.5 bg-rose-600 text-white rounded-lg font-bold text-xs hover:bg-rose-700 transition-colors"
                >
                  Dial 1066 Now
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Doctor Cards Grid */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Showing {filteredDoctors.length} Accredited Specialists
              </span>
              <span className="text-xs text-slate-400">Verified NMC / State Medical Council credentials</span>
            </div>

            {loading ? (
              <div className="py-20 text-center space-y-3">
                <div className="w-8 h-8 border-4 border-[#0056B3] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-slate-500 font-semibold">Loading doctor schedules from database...</p>
              </div>
            ) : filteredDoctors.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
                <Stethoscope className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-700">No doctors match your criteria</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try clearing your search query or selecting &quot;All Specialties&quot; to see all available hospital specialists.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setSelectedDept("");
                    setSelectedBranch("");
                    setMaxFee(2500);
                  }}
                  className="px-4 py-2 bg-[#0056B3] text-white rounded-lg text-xs font-bold mt-2"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDoctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row gap-6 justify-between items-start"
                  >
                    {/* Doctor Info */}
                    <div className="flex gap-4">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-[#0056B3] to-[#00A6A6] text-white flex items-center justify-center font-bold text-2xl shrink-0 shadow-md">
                        {doc.fullName.replace("Dr. ", "").charAt(0)}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/doctors/${doc.id}`} className="text-lg font-bold text-[#102A43] hover:text-[#0056B3] transition-colors font-display">
                            {doc.fullName}
                          </Link>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0056B3] border border-blue-200">
                            Reg: {doc.registrationNumber}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-[#0056B3]">{doc.specialization}</p>
                        <p className="text-xs text-slate-600">{doc.qualification}</p>

                        <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#00A6A6]" />
                            <span>{doc.experienceYears}+ Yrs Exp</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#00A6A6]" />
                            <span>{doc.branch?.name?.split(",")[0]}</span>
                          </span>
                          <span className="flex items-center gap-1 text-amber-600 font-semibold">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>{doc.rating} ({doc.totalReviews} reviews)</span>
                          </span>
                        </div>

                        {doc.biography && (
                          <p className="text-xs text-slate-500 line-clamp-2 pt-2 max-w-xl">
                            {doc.biography}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Booking & Fee CTA Box */}
                    <div className="sm:border-l sm:border-slate-100 sm:pl-6 w-full sm:w-48 shrink-0 flex flex-col justify-between h-full pt-4 sm:pt-0 border-t border-slate-100">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">
                          OPD Consultation Fee
                        </span>
                        <span className="text-2xl font-black text-[#102A43] font-display">
                          ₹{doc.consultationFee}
                        </span>
                        <span className="text-[11px] text-emerald-600 block font-medium mt-0.5">
                          ✓ Slots Available Today
                        </span>
                      </div>

                      <div className="pt-4 space-y-2">
                        <Link
                          href={`/book-appointment?doctorId=${doc.id}`}
                          className="w-full py-2.5 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold text-center block shadow-md shadow-blue-700/20 active:scale-95 transition-all"
                        >
                          Book Slot Now
                        </Link>
                        <Link
                          href={`/doctors/${doc.id}`}
                          className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold text-center block border border-slate-200 transition-colors"
                        >
                          View Full Profile
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <AIChatWidget />
      <PublicFooter />
    </div>
  );
}
