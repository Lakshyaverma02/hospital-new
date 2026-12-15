"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  Sparkles,
  HeartPulse,
  Activity,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";

export default function HealthPackagesPage() {
  const packages = [
    {
      id: "pkg-1",
      title: "Master Health Checkup",
      subtitle: "Full-body preventive screening for working professionals and adults",
      price: "₹3,499",
      originalPrice: "₹7,200",
      parameters: 64,
      idealFor: "Adults aged 25-50",
      fasting: "10-12 hours overnight fasting required",
      tests: [
        "Complete Blood Count (CBC with ESR)",
        "Liver Function Test (LFT 11 Parameters)",
        "Kidney Function Test (KFT with Electrolytes)",
        "Lipid Profile (Cholesterol, HDL, LDL, Triglycerides)",
        "Fasting Blood Sugar & Urine Routine Examination",
        "12-Lead Electrocardiogram (ECG)",
        "Digital Chest X-Ray PA View",
        "Senior Internal Medicine Specialist Consultation",
      ],
      popular: true,
    },
    {
      id: "pkg-2",
      title: "Executive Cardiac Wellness Profile",
      subtitle: "Comprehensive heart risk stratification and coronary artery disease prevention",
      price: "₹5,999",
      originalPrice: "₹11,500",
      parameters: 48,
      idealFor: "Individuals with hypertension, family history, or high stress",
      fasting: "10-12 hours fasting required",
      tests: [
        "Treadmill Stress Test (TMT / Stress ECG)",
        "2D Echocardiography with Color Doppler Imaging",
        "High-Sensitivity C-Reactive Protein (hs-CRP)",
        "Glycosylated Hemoglobin (HbA1c)",
        "Comprehensive Lipid Profile & Serum Homocysteine",
        "Serum Creatinine, Blood Urea Nitrogen & Uric Acid",
        "Senior Cardiologist Clinical Review & Lifestyle Diet Plan",
      ],
      popular: false,
    },
    {
      id: "pkg-3",
      title: "Comprehensive Senior Citizen Wellness",
      subtitle: "Specialized geriatric screening focusing on joint mobility, bone density, and vitality",
      price: "₹4,299",
      originalPrice: "₹8,900",
      parameters: 58,
      idealFor: "Seniors aged 60+",
      fasting: "Fasting blood sample + post-prandial test",
      tests: [
        "Bone Mineral Density (DEXA Spine & Femur Scan)",
        "Serum Vitamin D3 & Vitamin B12 Levels",
        "Thyroid Profile (Total T3, Total T4, Ultrasensitive TSH)",
        "HbA1c & Fasting / Post-Prandial Blood Glucose",
        "Liver & Renal Function Tests",
        "Ophthalmology Cataract & Glaucoma Evaluation",
        "Audiometry Hearing Screening & Geriatric Consultation",
      ],
      popular: false,
    },
    {
      id: "pkg-4",
      title: "Women's Wellness & Cancer Screening",
      subtitle: "Dedicated screening covering hormonal health, breast and cervical wellness",
      price: "₹4,799",
      originalPrice: "₹9,500",
      parameters: 52,
      idealFor: "Women aged 30+",
      fasting: "10 hours fasting required",
      tests: [
        "High-Resolution Bilateral Breast Ultrasound / Mammography",
        "Liquid-Based ThinPrep Pap Smear for Cervical Cancer Screening",
        "Pelvic Ultrasonography (USG Pelvis)",
        "Thyroid Stimulating Hormone (TSH)",
        "Complete Hemogram with Iron Studies & Ferritin",
        "Lipid & Kidney Profiles",
        "Consultant Obstetrician & Gynaecologist Review",
      ],
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      <section className="bg-gradient-to-r from-[#102A43] via-[#0056B3] to-[#004494] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Invest in Preventive Health
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-display text-white">
            Curated Health Checkup Packages
          </h1>
          <p className="text-blue-100 text-sm sm:text-base max-w-2xl leading-relaxed">
            Early diagnosis prevents severe clinical complications. Choose customized diagnostic checkups with same-day reports on your patient portal.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`bg-white rounded-3xl p-8 border ${
                pkg.popular
                  ? "border-[#0056B3] ring-2 ring-blue-500/20 shadow-xl"
                  : "border-slate-200 shadow-sm"
              } flex flex-col justify-between relative overflow-hidden`}
            >
              {pkg.popular && (
                <span className="absolute top-5 right-5 text-[10px] font-bold px-3 py-1 rounded-full bg-blue-100 text-[#0056B3] uppercase tracking-wider">
                  MOST POPULAR
                </span>
              )}

              <div>
                <h3 className="text-xl font-bold text-[#102A43] font-display">{pkg.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{pkg.subtitle}</p>

                <div className="my-6 pb-6 border-b border-slate-100 flex items-baseline justify-between">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-[#102A43] font-display">{pkg.price}</span>
                      <span className="text-xs text-slate-400 line-through">{pkg.originalPrice}</span>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600 block mt-0.5">
                      {pkg.parameters} Diagnostic Parameters Included
                    </span>
                  </div>
                  <div className="text-right text-[11px] text-slate-400">
                    <span className="block font-medium">{pkg.idealFor}</span>
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  <span className="text-xs font-bold uppercase text-slate-400 tracking-wider block">
                    Diagnostic Investigations:
                  </span>
                  {pkg.tests.map((test, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{test}</span>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-[#0056B3] inline mr-1.5" />
                  <span>Preparation: {pkg.fasting}</span>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-100">
                <Link
                  href={`/book-appointment?service=${encodeURIComponent(pkg.title)}`}
                  className="w-full py-3.5 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-blue-700/20 active:scale-95 transition-all"
                >
                  <span>Book {pkg.title}</span>
                  <ArrowRight className="w-4 h-4" />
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

