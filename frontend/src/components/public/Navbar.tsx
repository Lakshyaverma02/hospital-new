"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  PhoneCall,
  Calendar,
  Search,
  User,
  Menu,
  X,
  ShieldAlert,
  Activity,
  ChevronDown,
  Building2,
  Stethoscope,
  HeartPulse,
  Sparkles,
} from "lucide-react";

export function PublicNavbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    // Check if user is logged in
    const userStr = localStorage.getItem("medicore_user") || localStorage.getItem("mediflow_user");
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (e) {}
    }

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Our Doctors", href: "/doctors" },
    { label: "Specialties", href: "/specialties" },
    { label: "Hospitals", href: "/hospitals" },
    { label: "Health Packages", href: "/health-packages" },
    { label: "Book Appointment", href: "/book-appointment" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-sm transition-all duration-200">
      {/* 1. TOP ANNOUNCEMENT BAR (Emergency & Helpline) */}
      <div className="bg-[#102A43] text-white text-xs py-2 px-4 border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-rose-300 font-semibold animate-pulse">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>24/7 Emergency & Trauma Hotline:</span>
              <a href="tel:1066" className="text-white bg-rose-600 hover:bg-rose-700 px-2 py-0.5 rounded text-xs tracking-wider font-bold">
                1066
              </a>
              <span className="text-slate-400 hidden sm:inline">|</span>
              <a href="tel:+911126515050" className="hover:underline text-slate-200 hidden sm:inline">
                +91-11-2651-5050
              </a>
            </div>

            <span className="hidden lg:inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              NABH & JCI Accredited Hospital Network
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <Link href="/hospitals" className="text-slate-300 hover:text-white flex items-center gap-1 hidden md:flex">
              <Building2 className="w-3.5 h-3.5 text-[#00A6A6]" />
              <span>Locations: Delhi NCR, Mohali, Dehradun</span>
            </Link>
            <span className="text-slate-500 hidden md:inline">|</span>
            <Link href="/contact" className="text-slate-300 hover:text-white">
              Patient Support
            </Link>
            <span className="text-slate-500">|</span>
            {currentUser ? (
              <Link
                href={
                  currentUser.role === "PATIENT"
                    ? "/dashboard/patient"
                    : currentUser.role === "DOCTOR"
                    ? "/dashboard/doctor"
                    : "/dashboard/admin"
                }
                className="text-teal-300 hover:text-white font-semibold flex items-center gap-1"
              >
                <User className="w-3.5 h-3.5" />
                <span>Hi, {currentUser.fullName?.split(" ")[0]} ({currentUser.role})</span>
              </Link>
            ) : (
              <Link href="/login" className="text-teal-300 hover:text-white font-semibold flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                <span>Portal Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 2. MAIN BRAND NAVIGATION BAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo (Max Healthcare Inspired) */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#0056B3] to-[#00A6A6] flex items-center justify-center text-white shadow-md shadow-blue-900/20 group-hover:scale-105 transition-transform">
              <HeartPulse className="w-7 h-7 text-white" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-2xl font-black tracking-tight text-[#102A43] font-display">
                  Medi<span className="text-[#0056B3]">Core</span>
                </span>
                <span className="text-xs font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-50 text-[#0056B3] border border-blue-200">
                  MAX
                </span>
              </div>
              <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Super Speciality Hospitals
              </span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden xl:flex items-center gap-1 text-sm font-semibold text-slate-700">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "text-[#0056B3] bg-blue-50/80 font-bold"
                      : "hover:text-[#0056B3] hover:bg-slate-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Quick Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/doctors"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-[#0056B3] border border-slate-200 hover:border-blue-300 rounded-lg bg-slate-50 hover:bg-white transition-all shadow-sm"
            >
              <Stethoscope className="w-4 h-4 text-[#00A6A6]" />
              <span>Find Doctor</span>
            </Link>

            <Link
              href="/book-appointment"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#0056B3] hover:bg-[#004494] active:scale-95 rounded-lg shadow-md shadow-blue-700/25 transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </Link>

            {currentUser ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors"
              >
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <span>Login</span>
              </Link>
            )}
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-6 space-y-2 shadow-xl animate-in slide-in-from-top duration-200">
          <div className="grid grid-cols-2 gap-2 mb-3">
            <Link
              href="/book-appointment"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 p-2.5 bg-[#0056B3] text-white rounded-lg text-xs font-bold"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </Link>
            <Link
              href="/doctors"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 p-2.5 bg-slate-100 text-slate-800 rounded-lg text-xs font-bold border border-slate-200"
            >
              <Search className="w-4 h-4 text-[#0056B3]" />
              <span>Find Doctor</span>
            </Link>
          </div>

          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-sm font-semibold text-slate-700 hover:text-[#0056B3] hover:bg-blue-50/50 rounded-lg"
            >
              {link.label}
            </Link>
          ))}

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <a
              href="tel:1066"
              className="flex items-center justify-center gap-2 py-2.5 bg-rose-600 text-white rounded-lg text-xs font-bold"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call 24/7 Emergency (1066)</span>
            </a>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 py-2 bg-slate-100 text-slate-800 rounded-lg text-xs font-bold"
            >
              <User className="w-4 h-4" />
              <span>Patient & Staff Login</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

