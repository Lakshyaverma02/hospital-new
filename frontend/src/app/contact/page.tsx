"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  PhoneCall,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Building2,
  ShieldAlert,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { AIChatWidget } from "@/components/public/AIChatWidget";

export default function ContactUsPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    hospital: "Max Saket",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      <section className="bg-gradient-to-r from-[#102A43] via-[#0056B3] to-[#004494] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
            24x7 Patient Care & Helplines
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-display text-white">
            Contact MediCore Max Healthcare
          </h1>
          <p className="text-blue-100 text-sm sm:text-base max-w-2xl leading-relaxed">
            Reach out to our emergency dispatch desk, centralized appointment coordinators, or international patient care teams.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Quick Helplines */}
          <div className="lg:col-span-5 space-y-6">
            {/* Emergency Hotline Alert */}
            <div className="bg-rose-600 text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-rose-900/20 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  <PhoneCall className="w-6 h-6 text-white animate-pulse" />
                </div>
                <div>
                  <span className="text-xs uppercase font-bold text-rose-200">Critical Medical Emergency</span>
                  <h3 className="text-2xl font-black text-white font-display">Dial 1066 (24x7)</h3>
                </div>
              </div>
              <p className="text-xs text-rose-100 leading-relaxed">
                Direct hotline to our centralized Emergency Resuscitation Operations Center. ACLS ambulances dispatched immediately across Delhi NCR.
              </p>
              <div className="pt-2 border-t border-rose-500 flex items-center justify-between text-xs text-rose-100 font-semibold">
                <span>Direct Line: +91-11-2651-5050</span>
                <span>Trauma Bays: Saket & Smart</span>
              </div>
            </div>

            {/* General Contacts Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
              <h3 className="text-base font-bold text-[#102A43] font-display border-b border-slate-100 pb-3">
                Hospital Locations & Helplines
              </h3>

              <div className="space-y-4 text-xs">
                <div>
                  <h4 className="font-bold text-[#102A43]">Max Super Speciality Hospital, Saket</h4>
                  <p className="text-slate-500">1, 2, Press Enclave Marg, Saket District Centre, New Delhi 110017</p>
                  <p className="text-slate-700 font-semibold mt-1">Phone: +91-11-2651-5050</p>
                </div>

                <div>
                  <h4 className="font-bold text-[#102A43]">Max Smart Super Speciality Hospital, Saket</h4>
                  <p className="text-slate-500">Mandir Marg, Press Enclave Road, Saket, New Delhi 110017</p>
                  <p className="text-slate-700 font-semibold mt-1">Phone: +91-11-7121-2121</p>
                </div>

                <div>
                  <h4 className="font-bold text-[#102A43]">Max Multi Speciality Hospital, Patparganj</h4>
                  <p className="text-slate-500">108A, I.P. Extension, Patparganj, Delhi 110092</p>
                  <p className="text-slate-700 font-semibold mt-1">Phone: +91-11-4303-3333</p>
                </div>

                <div>
                  <h4 className="font-bold text-[#102A43]">Max Super Speciality Hospital, Mohali</h4>
                  <p className="text-slate-500">Near Civil Hospital, Phase 6, Mohali, Punjab 160055</p>
                  <p className="text-slate-700 font-semibold mt-1">Phone: +91-172-665-2000</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[#102A43] font-display">Send an Enquiry or Feedback</h3>
                <p className="text-xs text-slate-500 mt-1">Our hospital administration desk will respond within 4 business hours</p>
              </div>

              {submitted ? (
                <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-emerald-900">Thank You! Your Message Has Been Sent.</h4>
                  <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                    A patient coordinator from MediCore Max Healthcare has received your request and will contact you via phone or email.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold mt-2"
                  >
                    Submit Another Query
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Vikramaditya Sharma"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Contact Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91-98110-00000"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="vikram@example.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Hospital Branch
                      </label>
                      <select
                        value={formData.hospital}
                        onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                      >
                        <option value="Max Saket">Max Super Speciality Hospital, Saket</option>
                        <option value="Max Smart">Max Smart Hospital, Saket</option>
                        <option value="Max Patparganj">Max Hospital, Patparganj</option>
                        <option value="Max Mohali">Max Hospital, Mohali</option>
                        <option value="Max Dehradun">Max Hospital, Dehradun</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                      Enquiry / Feedback Details *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Please share details about your requirement (e.g. bed availability, surgery enquiry, insurance pre-authorization, or doctor availability)..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-blue-700/20 active:scale-95 transition-all"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Enquiry</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <AIChatWidget />
      <PublicFooter />
    </div>
  );
}

