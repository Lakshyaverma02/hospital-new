import React from "react";
import Link from "next/link";
import {
  HeartPulse,
  PhoneCall,
  Mail,
  MapPin,
  ShieldCheck,
  Award,
  Clock,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="bg-[#102A43] text-white border-t border-slate-800">
      {/* 1. EMERGENCY CALLOUT BANNER */}
      <div className="bg-[#0056B3] py-8 px-4 sm:px-6 lg:px-8 border-b border-blue-600/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white shrink-0">
              <PhoneCall className="w-8 h-8 text-rose-300 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-display">
                Need Immediate Emergency or Trauma Care?
              </h3>
              <p className="text-blue-100 text-sm mt-0.5">
                24x7 ACLS Ambulance Network, Level-1 Trauma Bays, and Dedicated Cardiac & Stroke Team.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="tel:1066"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-black text-base rounded-xl shadow-lg shadow-rose-900/40 transition-all tracking-wider"
            >
              <PhoneCall className="w-5 h-5" />
              <span>DIAL 1066</span>
            </a>
            <Link
              href="/book-appointment"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-[#0056B3] hover:bg-blue-50 active:scale-95 font-bold text-sm rounded-xl shadow-lg transition-all"
            >
              <span>Book OPD Appointment</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* 2. MAIN FOOTER CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Col 1: Brand & Accreditations */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0056B3] to-[#00A6A6] flex items-center justify-center text-white shadow-md">
                <HeartPulse className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight text-white font-display">
                  Medi<span className="text-[#00A6A6]">Core</span> MAX
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                  Super Speciality Healthcare Network
                </span>
              </div>
            </div>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-sm">
              MediCore Max Healthcare is one of India&apos;s premier integrated healthcare delivery providers, combining cutting-edge robotic surgical technology, renowned clinicians, and compassionate care.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-slate-300">
                <Award className="w-4 h-4 text-amber-400" />
                <span>NABH Accredited</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>JCI Gold Standard</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-slate-300">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>24x7 Inpatient & ICU</span>
              </div>
            </div>

            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#00A6A6] shrink-0 mt-0.5" />
                <span>Corporate Office: 1, 2, Press Enclave Marg, Saket, New Delhi 110017</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#00A6A6] shrink-0" />
                <span>care@maxhealthcare.in / support@medicore.io</span>
              </div>
            </div>
          </div>

          {/* Col 2: Centers of Excellence */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-teal-400 mb-4 font-display">
              Centers of Excellence
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/specialties" className="hover:text-white hover:underline transition-colors">
                  Cardiac Sciences & Bypass
                </Link>
              </li>
              <li>
                <Link href="/specialties" className="hover:text-white hover:underline transition-colors">
                  Cancer Care & Robotic Oncology
                </Link>
              </li>
              <li>
                <Link href="/specialties" className="hover:text-white hover:underline transition-colors">
                  Orthopaedics & Joint Replacement
                </Link>
              </li>
              <li>
                <Link href="/specialties" className="hover:text-white hover:underline transition-colors">
                  Neurosciences & Spine Surgery
                </Link>
              </li>
              <li>
                <Link href="/specialties" className="hover:text-white hover:underline transition-colors">
                  Liver & Biliary Sciences
                </Link>
              </li>
              <li>
                <Link href="/specialties" className="hover:text-white hover:underline transition-colors">
                  Kidney Transplant & Nephrology
                </Link>
              </li>
              <li>
                <Link href="/specialties" className="hover:text-white hover:underline transition-colors">
                  Obstetrics & Gynaecology
                </Link>
              </li>
              <li>
                <Link href="/specialties" className="hover:text-white hover:underline transition-colors">
                  Paediatrics & Neonatology
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Hospital Locations */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-teal-400 mb-4 font-display">
              Hospitals Network
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/hospitals" className="hover:text-white hover:underline transition-colors">
                  Max Super Speciality, Saket
                </Link>
              </li>
              <li>
                <Link href="/hospitals" className="hover:text-white hover:underline transition-colors">
                  Max Smart Super Speciality, Saket
                </Link>
              </li>
              <li>
                <Link href="/hospitals" className="hover:text-white hover:underline transition-colors">
                  Max Multi Speciality, Patparganj
                </Link>
              </li>
              <li>
                <Link href="/hospitals" className="hover:text-white hover:underline transition-colors">
                  Max Super Speciality, Mohali
                </Link>
              </li>
              <li>
                <Link href="/hospitals" className="hover:text-white hover:underline transition-colors">
                  Max Super Speciality, Dehradun
                </Link>
              </li>
              <li>
                <Link href="/hospitals" className="hover:text-white hover:underline transition-colors">
                  Max Super Speciality, Vaishali
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Quick Links & Patient Portal */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-teal-400 mb-4 font-display">
              Patient Care & Portals
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/book-appointment" className="hover:text-white hover:underline transition-colors text-emerald-400 font-semibold">
                  Book Online Consultation
                </Link>
              </li>
              <li>
                <Link href="/doctors" className="hover:text-white hover:underline transition-colors">
                  Find Doctor by Specialty
                </Link>
              </li>
              <li>
                <Link href="/health-packages" className="hover:text-white hover:underline transition-colors">
                  Executive Health Checkups
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white hover:underline transition-colors">
                  Patient Health Records Portal
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white hover:underline transition-colors">
                  Doctor & Staff Workspace
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white hover:underline transition-colors">
                  Clinical Quality & TQM
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:underline transition-colors">
                  Emergency Feedback & TPA
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* 3. STATUTORY DISCLAIMERS & COPYRIGHT */}
        <div className="mt-12 pt-8 border-t border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            &copy; {new Date().getFullYear()} MediCore HMS & Max Healthcare Institute Ltd. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6 text-slate-400">
            <span className="hover:text-slate-200 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-200 cursor-pointer">Terms & Conditions</span>
            <span className="hover:text-slate-200 cursor-pointer">ABDM / ABHA Compliance</span>
            <span className="hover:text-slate-200 cursor-pointer">Biomedical Waste Reports</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

