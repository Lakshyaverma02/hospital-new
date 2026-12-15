"use client";

import React, { useEffect, useState } from "react";
import {
  Pill,
  Search,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  DollarSign,
  Package,
  Layers,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";

export default function PharmacyDashboardPage() {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [actionSuccess, setActionSuccess] = useState("");

  const [newMed, setNewMed] = useState({
    name: "",
    genericName: "",
    category: "Antibiotics",
    form: "Tablet",
    strength: "500 mg",
    unitPrice: "15",
    mrp: "25",
    stockQuantity: "200",
    reorderLevel: "30",
  });

  const loadPharmacyData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/pharmacy/medicines${search ? `?search=${encodeURIComponent(search)}` : ""}`);
      setMedicines(res.data.medicines || []);
      setSummary(res.data.summary || {});
    } catch (e) {
      console.error("Error loading pharmacy medicines", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPharmacyData();
  }, [search]);

  const handleAddMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/pharmacy/medicines", newMed);
      setActionSuccess("New formulary medicine added successfully!");
      setShowAddModal(false);
      setNewMed({
        name: "",
        genericName: "",
        category: "Antibiotics",
        form: "Tablet",
        strength: "500 mg",
        unitPrice: "15",
        mrp: "25",
        stockQuantity: "200",
        reorderLevel: "30",
      });
      loadPharmacyData();
    } catch (err: any) {
      alert("Failed to add medicine to formulary.");
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#102A43] font-display">
                Pharmacy Formulary & Inventory Control
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                PHARMACY
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Batch Tracking, Expiry Management, Dispensing Counter & Reorder Thresholds
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-blue-700/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Drug to Formulary</span>
          </button>
        </div>

        {actionSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{actionSuccess}</span>
          </div>
        )}

        {/* 1. INVENTORY SUMMARY KPIS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Active Formulary Items</span>
            <span className="text-2xl font-black text-[#102A43] mt-1 block">{summary.totalItems || 0}</span>
            <span className="text-[10px] text-slate-500">Antibiotics, Cardiovascular, Oncology, Analgesics</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-rose-500 font-bold uppercase block">Low Stock Alerts</span>
            <span className="text-2xl font-black text-rose-600 mt-1 block">{summary.lowStockCount || 0}</span>
            <span className="text-[10px] text-rose-500 font-semibold">Below Minimum Reorder Threshold</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] text-emerald-600 font-bold uppercase block">Total Valuation</span>
            <span className="text-2xl font-black text-emerald-700 mt-1 block">
              ₹{(summary.totalInventoryValue || 0).toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500">At Acquisition Cost Basis</span>
          </div>
        </div>

        {/* 2. MEDICINE INVENTORY CATALOG */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#102A43] font-display">
                Hospital Drug Formulary & Batch Inventory ({medicines.length})
              </h3>
              <p className="text-xs text-slate-500">Live stock quantities, batch codes, and expiry tracking</p>
            </div>

            <div className="w-full sm:w-72 relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Brand or Generic name..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0056B3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="p-3">Brand Name</th>
                  <th className="p-3">Generic Name / Strength</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Batch Number</th>
                  <th className="p-3">Expiry Date</th>
                  <th className="p-3">MRP (₹)</th>
                  <th className="p-3">Current Stock</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {medicines.map((m) => {
                  const isLow = m.stockQuantity <= m.reorderLevel;
                  const latestBatch = m.batches?.[0];
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/60">
                      <td className="p-3 font-bold text-[#102A43]">{m.name}</td>
                      <td className="p-3">
                        <span className="font-semibold text-slate-700 block">{m.genericName}</span>
                        <span className="text-[11px] text-slate-400">{m.strength} ({m.form})</span>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0056B3] font-bold text-[10px]">
                          {m.category}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-600">
                        {latestBatch?.batchNumber || "BT-DEFAULT"}
                      </td>
                      <td className="p-3 text-slate-500">
                        {latestBatch?.expiryDate || "2028-12-31"}
                      </td>
                      <td className="p-3 font-bold text-slate-900">₹{m.mrp}</td>
                      <td className="p-3">
                        <span className={`font-black text-sm ${isLow ? "text-rose-600" : "text-emerald-700"}`}>
                          {m.stockQuantity}
                        </span>
                        <span className="text-[10px] text-slate-400 block">Min: {m.reorderLevel}</span>
                      </td>
                      <td className="p-3 text-right">
                        {isLow ? (
                          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold uppercase">
                            Low Stock
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                            In Stock
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ADD DRUG MODAL */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-bold text-[#102A43] font-display">Add Drug to Pharmacy Catalog</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddMedicine} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Brand Name *</label>
                    <input
                      type="text"
                      required
                      value={newMed.name}
                      onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                      placeholder="e.g. Pantocid 40"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Generic Molecule *</label>
                    <input
                      type="text"
                      required
                      value={newMed.genericName}
                      onChange={(e) => setNewMed({ ...newMed, genericName: e.target.value })}
                      placeholder="e.g. Pantoprazole Sodium"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Category</label>
                    <select
                      value={newMed.category}
                      onChange={(e) => setNewMed({ ...newMed, category: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    >
                      <option value="Antibiotics">Antibiotics</option>
                      <option value="Cardiovascular">Cardiovascular</option>
                      <option value="Analgesics">Analgesics</option>
                      <option value="Antidiabetic">Antidiabetic</option>
                      <option value="Gastrointestinal">Gastrointestinal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Strength</label>
                    <input
                      type="text"
                      value={newMed.strength}
                      onChange={(e) => setNewMed({ ...newMed, strength: e.target.value })}
                      placeholder="e.g. 40 mg"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">Stock Quantity</label>
                    <input
                      type="number"
                      value={newMed.stockQuantity}
                      onChange={(e) => setNewMed({ ...newMed, stockQuantity: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase text-slate-500 mb-1">MRP (₹)</label>
                    <input
                      type="number"
                      value={newMed.mrp}
                      onChange={(e) => setNewMed({ ...newMed, mrp: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#0056B3] hover:bg-[#004494] text-white rounded-xl font-bold uppercase shadow-md shadow-blue-700/20"
                  >
                    Save Drug
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

