"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Building2,
  Users,
  CreditCard,
  Lock,
  CheckCircle2,
  ExternalLink,
  Plus,
  TrendingUp,
  Server,
  Layers,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function SuperAdminDashboardPage() {
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrgs() {
      try {
        setLoading(true);
        const res = await api.get("/hospitals");
        setOrganizations(res.data || []);
      } catch (e) {
        console.error("Failed to load organizations", e);
      } finally {
        setLoading(false);
      }
    }
    loadOrgs();
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#102A43] font-display">
                Multi-Tenant SaaS Control Center
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                SUPER ADMIN
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Multi-Hospital Cloud Tenancy, Branch Provisioning, Subscriptions & Platform-Wide Isolation
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Tenant Scoping Active</span>
            </span>
          </div>
        </div>

        {/* 1. SAAS PLATFORM KPIS */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Healthcare Chains</span>
            <span className="text-2xl font-black text-[#102A43] mt-1 block">{organizations.length}</span>
            <span className="text-[10px] text-slate-500">Max Healthcare & Fortis Care</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-emerald-600 font-bold uppercase block">Total Branches</span>
            <span className="text-2xl font-black text-emerald-700 mt-1 block">
              {organizations.reduce((sum, o) => sum + (o.branches?.length || 0), 0)}
            </span>
            <span className="text-[10px] text-slate-500">Delhi NCR, Mohali, Dehradun</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-[#0056B3] font-bold uppercase block">Cloud Subscriptions</span>
            <span className="text-2xl font-black text-[#0056B3] mt-1 block">Active (Annual)</span>
            <span className="text-[10px] text-slate-500">Enterprise Multi-Specialty</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-purple-600 font-bold uppercase block">Database Security</span>
            <span className="text-2xl font-black text-purple-700 mt-1 block">Strict RBAC</span>
            <span className="text-[10px] text-purple-600 font-semibold">Protected Clinical Isolation</span>
          </div>
        </div>

        {/* 2. TENANT ORGANIZATIONS LIST */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#102A43] font-display">
                Provisioned Hospital Organizations
              </h3>
              <p className="text-xs text-slate-500">Configured tenant databases, branch networks, and active plans</p>
            </div>
          </div>

          <div className="space-y-4">
            {organizations.map((org) => (
              <div
                key={org.id}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-bold text-[#102A43] font-display">{org.name}</h4>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-100 text-[#0056B3]">
                        CODE: {org.code}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 uppercase">
                        {org.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Address: {org.address} | Contact: {org.contactEmail} ({org.contactPhone})
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Subscription Tier</span>
                    <span className="text-sm font-black text-[#0056B3] block">Enterprise Network</span>
                  </div>
                </div>

                {/* Branches Pill List */}
                <div className="pt-3 border-t border-slate-200">
                  <span className="text-xs font-bold uppercase text-slate-400 block mb-2">Hospital Branches:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {org.branches?.map((b: any) => (
                      <div
                        key={b.id}
                        className="p-3 bg-white rounded-xl border border-slate-200 text-xs flex items-center justify-between"
                      >
                        <div>
                          <span className="font-bold text-[#102A43] block truncate">{b.name}</span>
                          <span className="text-[11px] text-slate-500">{b.city}, {b.state}</span>
                        </div>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono shrink-0">
                          {b.totalBeds} Beds
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

