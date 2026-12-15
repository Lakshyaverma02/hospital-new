"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  HeartPulse,
  Stethoscope,
  Calendar,
  Search,
  Building2,
  PhoneCall,
  ShieldCheck,
  Award,
  Users,
  Clock,
  ArrowRight,
  CheckCircle2,
  Star,
  Activity,
  ChevronRight,
  Sparkles,
  MapPin,
  FileText,
  HelpCircle,
  ChevronDown,
  Microscope,
  Baby,
  Brain,
  Bone,
  Apple,
  Wind,
  ShieldAlert,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";
import { api } from "@/lib/api";

export default function HomePage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [searchDoctor, setSearchDoctor] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    async function loadData() {
      try {
        const [docsRes, deptsRes, hospRes] = await Promise.all([
          api.get("/doctors"),
          api.get("/departments"),
          api.get("/hospitals"),
        ]);
        setDoctors(docsRes.data || []);
        setDepartments(deptsRes.data || []);
        if (hospRes.data && hospRes.data.length > 0) {
          setHospitals(hospRes.data[0]?.branches || []);
        }
      } catch (e) {
        console.error("Failed to load homepage data", e);
      }
    }
    loadData();
  }, []);

  const healthPackages = [
    {
      title: "Master Health Checkup",
      subtitle: "Comprehensive whole-body diagnostic evaluation for men and women",
      price: "₹3,499",
      originalPrice: "₹7,200",
      testsCount: "64 Parameters",
      tests: ["Complete Blood Count (CBC)", "Liver Function Test (LFT)", "Kidney Function Test (KFT)", "Lipid Profile", "Fasting Blood Sugar", "Urine Routine", "ECG", "Chest X-Ray", "Physician Consultation"],
      tag: "POPULAR",
    },
    {
      title: "Executive Cardiac Wellness",
      subtitle: "Specialized cardiac risk assessment and cardiovascular profiling",
      price: "₹5,999",
      originalPrice: "₹11,500",
      testsCount: "48 Parameters",
      tests: ["Treadmill Stress Test (TMT)", "2D Echocardiography with Color Doppler", "High-Sensitivity CRP (hs-CRP)", "Lipid Sub-fractions", "HbA1c", "Senior Cardiologist Consultation"],
      tag: "HEART HEALTH",
    },
    {
      title: "Senior Citizen Comprehensive",
      subtitle: "Tailored geriatric health assessment focusing on mobility and vitality",
      price: "₹4,299",
      originalPrice: "₹8,900",
      testsCount: "58 Parameters",
      tests: ["Bone Mineral Density (DEXA)", "Serum Vitamin D3 & B12", "Thyroid Profile (T3, T4, TSH)", "HbA1c & Fasting Glucose", "Ophthalmology & Audiology Screening", "Geriatric Physician Consultation"],
      tag: "ELDER CARE",
    },
  ];

  const faqs = [
    {
      q: "How do I book an OPD consultation at MediCore Max Healthcare?",
      a: "You can book an appointment directly through our online booking engine in 3 simple steps: choose your specialty, select your preferred doctor and time slot, and confirm with your mobile number. You can also call our centralized booking desk at +91-11-2651-5050.",
    },
    {
      q: "What should I do in case of a critical medical emergency?",
      a: "In any life-threatening situation (such as severe chest pain, breathlessness, trauma, or stroke symptoms), immediately dial our dedicated 24x7 Emergency Hotline at 1066. Our ACLS ambulances with cardiac life-support are on standby across Delhi NCR and North India.",
    },
    {
      q: "Does MediCore Max Healthcare support cashless insurance and Ayushman Bharat / ABHA?",
      a: "Yes. All MediCore Max Super Speciality branches are empanelled with over 35 leading Third-Party Administrators (TPAs) and Private/Public Health Insurance providers for cashless hospitalization. We are also fully integrated with the National Health Authority's Ayushman Bharat Digital Mission (ABDM) and facilitate ABHA ID creation.",
    },
    {
      q: "Can I consult top Max doctors online via Teleconsultation?",
      a: "Yes! Most of our senior consultants provide secure, HIPAA-compliant video consultations for initial guidance, second opinions, and follow-up reviews. Digital prescriptions are delivered instantly to your Patient Portal.",
    },
    {
      q: "How can I access my laboratory reports and doctor prescriptions?",
      a: "You can securely access, view, and download all your diagnostic lab test results, imaging reports, and electronic prescriptions through the MediCore Patient Portal using your registered mobile number or UHID.",
    },
  ];

  const specialtiesList = [
    { name: "Cardiology", desc: "Complex Angioplasty, TAVI, Bypass & Electrophysiology", icon: HeartPulse, count: "18+ Specialists" },
    { name: "Oncology", desc: "Da Vinci Robotic Surgery, Immunotherapy & LINAC", icon: Activity, count: "14+ Specialists" },
    { name: "Orthopaedics", desc: "Robotic Knee Replacement & Arthroscopic Surgery", icon: Bone, count: "16+ Specialists" },
    { name: "Neurosciences", desc: "Micro-Neurosurgery, Stroke Care & Brain Tumors", icon: Brain, count: "12+ Specialists" },
    { name: "Gastroenterology", desc: "Advanced Endoscopy, Liver Transplants & GI Cancers", icon: Apple, count: "10+ Specialists" },
    { name: "Paediatrics", desc: "Level-3 NICU, PICU & Paediatric Surgery", icon: Baby, count: "11+ Specialists" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans selection:bg-blue-100 selection:text-blue-900">
      <PublicNavbar />

      {/* 1. HERO SECTION (Max Healthcare Style) */}
      <section className="relative bg-gradient-to-br from-[#102A43] via-[#0A1F33] to-[#0056B3] text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Subtle background ambient circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-teal-300">
              <Sparkles className="w-4 h-4 text-teal-300" />
              <span>India&apos;s Most Trusted Multispecialty Healthcare Institution</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12] font-display text-white">
              Compassionate Care. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-cyan-200 to-white">
                World-Class Clinical
              </span>{" "}
              Excellence.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Experience internationally accredited multispecialty healthcare across Delhi NCR, Punjab, and Uttarakhand. Supported by 5,000+ renowned clinicians, pioneering Da Vinci robotic surgery, and round-the-clock emergency trauma support.
            </p>

            {/* Quick Action Hero Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/book-appointment"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#00A6A6] hover:bg-[#008A8A] active:scale-95 text-white font-bold text-sm rounded-xl shadow-xl shadow-teal-900/30 transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Doctor Appointment</span>
              </Link>

              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 active:scale-95 text-white font-semibold text-sm rounded-xl backdrop-blur-md border border-white/20 transition-all"
              >
                <Stethoscope className="w-4 h-4 text-cyan-300" />
                <span>Explore Doctors</span>
              </Link>

              <a
                href="tel:1066"
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-rose-600/90 hover:bg-rose-600 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-rose-900/40"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Emergency 1066</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="pt-6 grid grid-cols-3 gap-4 border-t border-white/10 max-w-lg">
              <div>
                <span className="block text-2xl font-black text-white font-display">3,500+</span>
                <span className="text-xs text-slate-300">Operational Beds</span>
              </div>
              <div>
                <span className="block text-2xl font-black text-white font-display">5,000+</span>
                <span className="text-xs text-slate-300">Top Clinicians</span>
              </div>
              <div>
                <span className="block text-2xl font-black text-white font-display">99.4%</span>
                <span className="text-xs text-slate-300">Patient Satisfaction</span>
              </div>
            </div>
          </div>

          {/* Hero Right Quick Booking Card */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-800 border border-slate-100 relative">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-[#102A43] font-display">
                    Quick Appointment Booking
                  </h3>
                  <p className="text-xs text-slate-500">Book guaranteed slots in under 60 seconds</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0056B3] flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  window.location.href = `/book-appointment?doctor=${encodeURIComponent(searchDoctor)}&specialty=${encodeURIComponent(selectedSpecialty)}&location=${encodeURIComponent(selectedLocation)}`;
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Select Hospital Location
                  </label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:bg-white font-medium"
                  >
                    <option value="">All Hospital Branches (Delhi NCR, Mohali, Dehradun)</option>
                    {hospitals.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Medical Specialty / Department
                  </label>
                  <select
                    value={selectedSpecialty}
                    onChange={(e) => setSelectedSpecialty(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:bg-white font-medium"
                  >
                    <option value="">Choose Clinical Department...</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Search Doctor by Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={searchDoctor}
                      onChange={(e) => setSearchDoctor(e.target.value)}
                      placeholder="e.g. Dr. Balbir Singh, Dr. Harit Chaturvedi..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0056B3] focus:bg-white font-medium"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#0056B3] hover:bg-[#004494] active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-blue-700/25 transition-all flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Find Available Slots & Book</span>
                </button>
              </form>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> No Booking Fee
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0056B3]" /> 100% Verified Clinicians
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATS & ACCREDITATION BANNER */}
      <section className="bg-white py-6 border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="border-r border-slate-100 last:border-none">
            <span className="block text-2xl sm:text-3xl font-black text-[#0056B3] font-display">15+</span>
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Super Speciality Hospitals</span>
          </div>
          <div className="border-r border-slate-100 last:border-none">
            <span className="block text-2xl sm:text-3xl font-black text-[#00A6A6] font-display">35,000+</span>
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Major Surgeries Annually</span>
          </div>
          <div className="border-r border-slate-100 last:border-none">
            <span className="block text-2xl sm:text-3xl font-black text-[#102A43] font-display">NABH & JCI</span>
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Dual Gold Accreditations</span>
          </div>
          <div>
            <span className="block text-2xl sm:text-3xl font-black text-rose-600 font-display">24x7</span>
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Critical Trauma Resuscitation</span>
          </div>
        </div>
      </section>

      {/* 3. CENTERS OF EXCELLENCE / SPECIALTIES */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00A6A6] mb-2">
              <Activity className="w-4 h-4" />
              <span>Specialised Clinical Disciplines</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#102A43] font-display">
              Centers of Clinical Excellence
            </h2>
            <p className="text-slate-500 text-sm mt-1 max-w-xl">
              Advanced tertiary and quaternary care programs backed by world-renowned specialists and state-of-the-art medical technology.
            </p>
          </div>
          <Link
            href="/specialties"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0056B3] hover:text-blue-800 hover:underline uppercase tracking-wider"
          >
            <span>View All Specialties</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {specialtiesList.map((spec, idx) => {
            const Icon = spec.icon;
            return (
              <Link
                key={idx}
                href={`/doctors?specialty=${encodeURIComponent(spec.name)}`}
                className="group bg-white p-7 rounded-2xl border border-slate-200/80 hover:border-blue-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-[#0056B3] text-[#0056B3] group-hover:text-white flex items-center justify-center transition-colors mb-5 shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#102A43] group-hover:text-[#0056B3] transition-colors font-display">
                    {spec.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {spec.desc}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-[#0056B3] transition-colors">
                  <span>{spec.count}</span>
                  <span className="flex items-center gap-1 text-[#0056B3]">
                    Book Consult <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURED SENIOR CLINICIANS (From Database) */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0056B3] mb-2">
                <Stethoscope className="w-4 h-4" />
                <span>Distinguished Faculty & Chairs</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#102A43] font-display">
                Meet Our Renowned Specialists
              </h2>
              <p className="text-slate-500 text-sm mt-1 max-w-xl">
                Leading medical minds in cardiac surgery, neurosciences, robotic oncology, and joint replacement.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0056B3] hover:text-blue-800 hover:underline uppercase tracking-wider"
            >
              <span>Explore All 20+ Doctors</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {doctors.slice(0, 4).map((doc) => (
              <div
                key={doc.id}
                className="bg-[#F5F9FC] rounded-2xl p-6 border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0056B3] to-[#00A6A6] text-white flex items-center justify-center font-bold text-xl shadow-md">
                      {doc.fullName.replace("Dr. ", "").charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-[#102A43] leading-snug">{doc.fullName}</h4>
                      <span className="text-xs font-semibold text-[#0056B3]">{doc.specialization}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                    {doc.qualification}
                  </p>

                  <div className="text-[11px] text-slate-500 space-y-1 mb-4">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#00A6A6]" />
                      <span>{doc.branch?.name?.split(",")[0]}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#00A6A6]" />
                      <span>{doc.experienceYears}+ Years Clinical Experience</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-amber-600 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{doc.rating} ({doc.totalReviews} patient reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Consultation Fee</span>
                    <span className="block text-sm font-black text-[#102A43]">₹{doc.consultationFee}</span>
                  </div>
                  <Link
                    href={`/book-appointment?doctorId=${doc.id}`}
                    className="px-3.5 py-2 bg-[#0056B3] hover:bg-[#004494] text-white rounded-lg text-xs font-bold shadow-sm transition-colors"
                  >
                    Book Slot
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HEALTH CHECKUP PACKAGES */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00A6A6] mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Preventive Healthcare Programs</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#102A43] font-display">
            Curated Health Checkup Packages
          </h2>
          <p className="text-slate-500 text-sm mt-2">
            Early detection saves lives. Choose customized comprehensive screening profiles designed by Max Healthcare diagnostic specialists.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {healthPackages.map((pkg, idx) => (
            <div
              key={idx}
              className={`rounded-3xl p-8 bg-white border ${
                idx === 0
                  ? "border-[#0056B3] ring-2 ring-blue-500/20 shadow-xl"
                  : "border-slate-200 shadow-sm"
              } flex flex-col justify-between relative overflow-hidden`}
            >
              {pkg.tag && (
                <span className="absolute top-4 right-4 text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-[#0056B3] uppercase tracking-wider">
                  {pkg.tag}
                </span>
              )}

              <div>
                <h3 className="text-xl font-bold text-[#102A43] font-display">{pkg.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{pkg.subtitle}</p>

                <div className="my-6 pb-6 border-b border-slate-100">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-[#102A43] font-display">{pkg.price}</span>
                    <span className="text-xs text-slate-400 line-through">{pkg.originalPrice}</span>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 mt-1 block">
                    Includes {pkg.testsCount} & Senior Consultant Review
                  </span>
                </div>

                <div className="space-y-2.5">
                  <span className="text-xs font-bold uppercase text-slate-400 tracking-wider block mb-2">
                    Key Investigations:
                  </span>
                  {pkg.tests.map((test, tIdx) => (
                    <div key={tIdx} className="flex items-center gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{test}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-4">
                <Link
                  href="/book-appointment?service=health-package"
                  className="w-full py-3 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-blue-700/20 transition-all"
                >
                  <span>Book Package Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. ADVANCED FACILITIES & ROBOTIC SURGERY */}
      <section className="bg-gradient-to-tr from-[#102A43] to-[#0A1F33] text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-400 block mb-2">
              Next-Generation Healthcare Technology
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight font-display text-white">
              State-of-the-Art Infrastructure & Facilities
            </h2>
            <p className="text-slate-300 text-sm mt-2">
              Pioneering cutting-edge medical hardware in India to ensure sub-millimeter precision, minimal blood loss, and rapid post-surgical recovery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-teal-400/20 text-teal-300 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white mb-2">Da Vinci Xi Surgical Robot</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                4th generation robotic assistance for complex cancer resections, prostatectomy, and cardiac repair.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-400/20 text-blue-300 flex items-center justify-center mb-4">
                <Activity className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white mb-2">TrueBeam Linear Accelerator</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Image-guided radiotherapy delivering radiation doses in minutes while safeguarding adjacent healthy tissue.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-cyan-400/20 text-cyan-300 flex items-center justify-center mb-4">
                <Microscope className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white mb-2">128-Slice Dual Source CT</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ultra-rapid coronary angiograms within a single heartbeat with minimal contrast and low radiation dosage.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-rose-400/20 text-rose-300 flex items-center justify-center mb-4">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white mb-2">Bi-Plane Hybrid Cath Lab</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Seamless real-time 3D vascular roadmapping for simultaneous open surgery and endovascular stenting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PATIENT TESTIMONIALS */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0056B3] block mb-2">
            Real Stories of Healing
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#102A43] font-display">
            Patient Testimonials
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Read inspiring journeys of patients treated at MediCore Max Super Speciality Hospitals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                &ldquo;Undergoing robotic knee replacement under Dr. Marya&apos;s team at Saket was the best decision of my life. Within 48 hours I was walking without pain, and I returned home on the third day. The nursing staff and physiotherapy were truly world class.&rdquo;
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-[#0056B3] font-bold flex items-center justify-center text-xs">
                AK
              </div>
              <div>
                <span className="block text-xs font-bold text-[#102A43]">Anand Kapoor</span>
                <span className="text-[11px] text-slate-400">Total Knee Arthroplasty (Saket)</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                &ldquo;When my father suffered an acute STEMI heart attack at 2 AM, the Emergency response at 1066 was phenomenal. The ambulance arrived in 11 minutes with emergency oxygen, and Dr. Balbir Singh performed primary angioplasty with zero delay. MediCore saved his life.&rdquo;
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-teal-100 text-[#00A6A6] font-bold flex items-center justify-center text-xs">
                SG
              </div>
              <div>
                <span className="block text-xs font-bold text-[#102A43]">Sunaina Gupta</span>
                <span className="text-[11px] text-slate-400">Emergency Golden Hour Intervention</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                &ldquo;The patient portal and lab reports system is so smooth. I downloaded all my father&apos;s biopsy and blood test records directly onto my phone. Cashless billing with our insurance was approved within 45 minutes of discharge. Highly recommend MediCore Max.&rdquo;
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-xs">
                RV
              </div>
              <div>
                <span className="block text-xs font-bold text-[#102A43]">Rohit Varma</span>
                <span className="text-[11px] text-slate-400">Oncology Inpatient Care</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. INTERACTIVE FAQ ACCORDION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0056B3] block mb-2">
            Have Questions?
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#102A43] font-display">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Everything you need to know about OPD appointments, hospital admissions, and emergency facilities.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-[#102A43] hover:text-[#0056B3] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#0056B3]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. AI CHATBOT & FOOTER */}
      <AIChatWidget />
      <PublicFooter />
    </div>
  );
}
