"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Stethoscope,
  Building2,
  FileText,
  Bed,
  CreditCard,
  Pill,
  Microscope,
  ShieldCheck,
  HeartPulse,
  LogOut,
  User,
  ShieldAlert,
  UserCheck,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("medicore_user") || localStorage.getItem("mediflow_user");
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (e) {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("medicore_token");
    localStorage.removeItem("medicore_user");
    localStorage.removeItem("mediflow_token");
    localStorage.removeItem("mediflow_user");
    window.location.href = "/login";
  };

  const navGroups = [
    {
      group: "Core Dashboards",
      items: [
        { name: "Executive Overview", href: "/dashboard/admin", icon: LayoutDashboard },
        { name: "Doctor Workspace", href: "/dashboard/doctor", icon: Stethoscope },
        { name: "Patient Portal", href: "/dashboard/patient", icon: User },
        { name: "Reception Desk", href: "/dashboard/reception", icon: Users },
      ],
    },
    {
      group: "Hospital Operations",
      items: [
        { name: "Emergency Trauma", href: "/dashboard/emergency", icon: ShieldAlert, badge: "RED" },
        { name: "Inpatient Wards & Beds", href: "/dashboard/nurse", icon: Bed },
        { name: "Pharmacy Formulary", href: "/dashboard/pharmacy", icon: Pill },
        { name: "Laboratory LIMS", href: "/dashboard/laboratory", icon: Microscope },
        { name: "Billing & Accounts", href: "/dashboard/billing", icon: CreditCard },
        { name: "HR & Employee Roster", href: "/dashboard/hr", icon: Users },
      ],
    },
    {
      group: "Platform Administration",
      items: [
        { name: "SaaS Super Admin", href: "/dashboard/super-admin", icon: ShieldCheck },
        { name: "Quality TQM Center", href: "/quality", icon: ShieldCheck },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-[#102A43] text-slate-200 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800 z-30 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0056B3] to-[#00A6A6] flex items-center justify-center text-white shadow-md shadow-blue-900/30">
            <HeartPulse className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-black tracking-tight text-white font-display">
                Medi<span className="text-teal-400">Core</span>
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
                MAX
              </span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Enterprise Hospital ERP
            </span>
          </div>
        </Link>
      </div>

      {/* User Status Pill */}
      {currentUser && (
        <div className="mx-3 mt-3 p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-7 h-7 rounded-lg bg-[#0056B3] text-white flex items-center justify-center font-bold text-xs shrink-0">
              {currentUser.fullName?.charAt(0) || "U"}
            </div>
            <div className="overflow-hidden">
              <span className="block text-xs font-bold text-white truncate">
                {currentUser.fullName}
              </span>
              <span className="block text-[10px] text-teal-400 uppercase font-mono font-semibold">
                {currentUser.role?.replace(/_/g, " ")}
              </span>
            </div>
          </div>
          <Link href="/login" className="text-slate-400 hover:text-white" title="Switch Role">
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5 text-xs">
        {navGroups.map((grp, gIdx) => (
          <div key={gIdx} className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 block mb-1">
              {grp.group}
            </span>
            {grp.items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-xl font-medium transition-all",
                    isActive
                      ? "bg-[#0056B3] text-white font-bold shadow-md shadow-blue-900/30"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  )}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-white" : "text-slate-400")} />
                    <span className="truncate">{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500 text-white font-mono">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer / Public Site / Logout */}
      <div className="p-3 border-t border-slate-800 space-y-1">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 text-teal-400" />
            <span>Public Website</span>
          </span>
          <span className="text-[10px] text-slate-400">Max Health</span>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-950/40 hover:text-rose-200 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out Session</span>
        </button>
      </div>
    </aside>
  );
}
