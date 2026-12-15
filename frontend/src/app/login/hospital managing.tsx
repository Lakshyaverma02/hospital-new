"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HeartPulse,
  Lock,
  Mail,
  User,
  ShieldCheck,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Stethoscope,
  Building2,
  Pill,
  Microscope,
  CreditCard,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";
import { api } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e?: React.FormEvent, customEmail?: string, customPassword?: string) => {
    if (e) e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    const loginEmail = customEmail || email;
    const loginPassword = customPassword || password;

    try {
      const res = await api.post("/auth/login", {
        email: loginEmail,
        password: loginPassword,
      });

      if (res.data.success && res.data.user) {
        const { token, user } = res.data;
        localStorage.setItem("medicore_token", token);
        localStorage.setItem("medicore_user", JSON.stringify(user));
        // Also keep mediflow compatibility
        localStorage.setItem("mediflow_token", token);
        localStorage.setItem("mediflow_user", JSON.stringify(user));

        // Route by role
        switch (user.role) {
          case "SUPER_ADMIN":
            router.push("/dashboard/super-admin");
            break;
          case "HOSPITAL_ADMIN":
            router.push("/dashboard/admin");
            break;
          case "DOCTOR":
            router.push("/dashboard/doctor");
            break;
          case "NURSE":
            router.push("/dashboard/nurse");
            break;
          case "RECEPTIONIST":
            router.push("/dashboard/reception");
            break;
          case "PATIENT":
            router.push("/dashboard/patient");
            break;
          case "PHARMACIST":
            router.push("/dashboard/pharmacy");
            break;
          case "LAB_TECHNICIAN":
            router.push("/dashboard/laboratory");
            break;
          case "BILLING_ACCOUNTANT":
            router.push("/dashboard/billing");
            break;
          case "HR_MANAGER":
            router.push("/dashboard/hr");
            break;
          default:
            router.push("/dashboard");
        }
      }
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.error || "Invalid email or password. Please verify credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  // 10 Demo Personas for Quick Switch & Evaluation
  const demoPersonas = [
    {
      role: "Patient",
      email: "patient.rahul@gmail.com",
      desc: "Rahul Mehra (UHID: MC-DEL-2026-0001)",
      color: "bg-emerald-50 text-emerald-800 border-emerald-200",
      icon: User,
    },
    {
      role: "Doctor",
      email: "dr.balbir@maxhealthcare.in",
      desc: "Dr. Balbir Singh (Cardiology Chairman)",
      color: "bg-blue-50 text-blue-800 border-blue-200",
      icon: Stethoscope,
    },
    {
      role: "Hospital Admin",
      email: "admin@maxhealthcare.in",
      desc: "Dr. Rameshwar Nath (Chief Operating Officer)",
      color: "bg-purple-50 text-purple-800 border-purple-200",
      icon: Building2,
    },
    {
      role: "Receptionist",
      email: "reception@maxhealthcare.in",
      desc: "Pooja Sharma (Front Desk & Check-in)",
      color: "bg-amber-50 text-amber-800 border-amber-200",
      icon: Users,
    },
    {
      role: "Nurse",
      email: "nurse.anita@maxhealthcare.in",
      desc: "Sister Anita D’Souza (Ward Incharge)",
      color: "bg-pink-50 text-pink-800 border-pink-200",
      icon: HeartPulse,
    },
    {
      role: "Pharmacist",
      email: "pharmacy@maxhealthcare.in",
      desc: "Suresh Menon (Pharmacy Dispensary)",
      color: "bg-teal-50 text-teal-800 border-teal-200",
      icon: Pill,
    },
    {
      role: "Lab Technician",
      email: "lab@maxhealthcare.in",
      desc: "Dr. Sunita Rao (Pathology & Diagnostics)",
      color: "bg-cyan-50 text-cyan-800 border-cyan-200",
      icon: Microscope,
    },
    {
      role: "Billing Officer",
      email: "billing@maxhealthcare.in",
      desc: "Gaurav Aggarwal (Accounts & Invoices)",
      color: "bg-indigo-50 text-indigo-800 border-indigo-200",
      icon: CreditCard,
    },
    {
      role: "HR Manager",
      email: "hr@maxhealthcare.in",
      desc: "Meenakshi Sundaram (Human Capital)",
      color: "bg-slate-50 text-slate-800 border-slate-200",
      icon: Users,
    },
    {
      role: "Super Admin",
      email: "superadmin@medicore.io",
      desc: "Vikramaditya Singhania (SaaS Network)",
      color: "bg-rose-50 text-rose-800 border-rose-200",
      icon: ShieldCheck,
    },
  ];

  const handleQuickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("Password@123");
    handleLogin(undefined, demoEmail, "Password@123");
  };

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-slate-800 font-sans">
      <PublicNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Login Form */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xl space-y-6">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#00A6A6]">
                Secure Enterprise Healthcare Access
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#102A43] font-display">
                MediCore Portal Sign In
              </h2>
              <p className="text-xs text-slate-500">
                Log in to access your electronic medical records, clinical rosters, or hospital administration software.
              </p>
            </div>

            {errorMessage && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="font-semibold">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Official Email / Patient Account
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@maxhealthcare.in or patient@gmail.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[11px] font-bold text-[#0056B3] hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-3 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-slate-400 hover:text-slate-600 absolute right-3 top-2.5"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-blue-700/25 active:scale-[0.99] transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating User...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
              <span>New patient to MediCore Max? </span>
              <Link href="/register" className="font-bold text-[#0056B3] hover:underline">
                Register Patient Account & Generate UHID
              </Link>
            </div>
          </div>

          {/* Right Column: 1-Click Instant Demo Role Switcher */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>1-Click Live Persona Switcher</span>
                </span>
                <h3 className="text-lg font-bold text-[#102A43] font-display">
                  Evaluate All 10 Enterprise Roles
                </h3>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-mono font-bold">
                Pass: Password@123
              </span>
            </div>

            <p className="text-xs text-slate-500">
              Click any role card below to test the corresponding dedicated dashboard with fully connected database records.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
              {demoPersonas.map((p, idx) => {
                const Icon = p.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickLogin(p.email)}
                    disabled={loading}
                    className={`p-3.5 rounded-2xl border text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${p.color} shadow-sm flex flex-col justify-between`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-black uppercase tracking-wider">{p.role}</span>
                      <Icon className="w-4 h-4 opacity-70" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold block truncate">{p.desc}</span>
                      <span className="text-[10px] opacity-75 font-mono truncate block">{p.email}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
