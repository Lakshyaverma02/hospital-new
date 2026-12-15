"use client";

import React, { useEffect, useState } from "react";
import {
  FlaskConical,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Download,
  Filter,
  Check,
  X,
  Loader2,
  ChevronRight,
  ClipboardList,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";
import { api } from "@/lib/api";
import { LabOrder, LabTest, LabResult, Patient, Doctor } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function LaboratoryPage() {
  const [activeTab, setActiveTab] = useState<"orders" | "catalog">("orders");
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [tests, setTests] = useState<LabTest[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [showAddResultModal, setShowAddResultModal] = useState(false);
  const [showAddTestModal, setShowAddTestModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);

  // Form states
  const [orderForm, setOrderForm] = useState({
    patient_id: "",
    doctor_id: "",
    priority: "ROUTINE",
    clinical_notes: "",
  });

  const [resultForm, setResultForm] = useState({
    parameter_name: "",
    measured_value: "",
    unit: "mg/dL",
    reference_range: "",
    flag: "NORMAL",
    technician_notes: "",
  });

  const [testForm, setTestForm] = useState({
    test_code: "",
    test_name: "",
    sample_type: "Blood",
    price: 350,
    normal_range_general: "",
    unit: "mg/dL",
    turnaround_hours: 4,
    description: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersRes, testsRes, patientsRes, doctorsRes] = await Promise.all([
        api.get("/laboratory/orders"),
        api.get("/laboratory/tests"),
        api.get("/patients"),
        api.get("/doctors"),
      ]);
      setOrders(ordersRes.data || []);
      setTests(testsRes.data || []);
      setPatients(patientsRes.data || []);
      setDoctors(doctorsRes.data || []);
    } catch (err) {
      console.error("Error loading laboratory data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      await api.patch(`/laboratory/orders/${orderId}/status?status=${newStatus}`);
      await fetchData();
    } catch (err) {
      alert("Failed to update status. Check permissions.");
    }
  };

  const handleVerifyOrder = async (orderId: string) => {
    try {
      await api.post(`/laboratory/orders/${orderId}/verify`);
      alert("Laboratory report verified and released successfully.");
      await fetchData();
    } catch (err) {
      alert("Failed to verify order.");
    }
  };

  const handleDownloadPDF = async (orderId: string, orderNumber: string) => {
    try {
      const response = await api.get(`/laboratory/orders/${orderId}/pdf`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Lab_Report_${orderNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Diagnostic report PDF download failed.");
    }
  };

  const handleAddResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      await api.post(`/laboratory/orders/${selectedOrder.id}/results`, resultForm);
      setShowAddResultModal(false);
      setResultForm({
        parameter_name: "",
        measured_value: "",
        unit: "mg/dL",
        reference_range: "",
        flag: "NORMAL",
        technician_notes: "",
      });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to record lab result.");
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/laboratory/orders", orderForm);
      setShowNewOrderModal(false);
      setOrderForm({
        patient_id: "",
        doctor_id: "",
        priority: "ROUTINE",
        clinical_notes: "",
      });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to place lab order.");
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/laboratory/tests", testForm);
      setShowAddTestModal(false);
      setTestForm({
        test_code: "",
        test_name: "",
        sample_type: "Blood",
        price: 350,
        normal_range_general: "",
        unit: "mg/dL",
        turnaround_hours: 4,
        description: "",
      });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to add test to catalog.");
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
    const matchesSearch =
      o.order_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.clinical_notes?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">Verified & Released</span>;
      case "PENDING_VERIFICATION":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">Pending Verification</span>;
      case "PROCESSING":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">In Analysis</span>;
      case "SAMPLE_COLLECTED":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">Sample Collected</span>;
      case "ORDERED":
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">Order Placed</span>;
    }
  };

  const getFlagBadge = (flag: string) => {
    switch (flag) {
      case "CRITICAL":
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-600 text-white animate-pulse">CRITICAL</span>;
      case "HIGH":
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-500 text-white">HIGH</span>;
      case "LOW":
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-sky-500 text-white">LOW</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">NORMAL</span>;
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <FlaskConical className="w-7 h-7 text-indigo-600" />
              Laboratory Diagnostic Center
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Sample requisition, quantitative analyte testing, pathologist sign-off & PDF reporting
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddTestModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50"
            >
              <Plus className="w-4 h-4" /> Add Test
            </button>
            <button
              onClick={() => setShowNewOrderModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
            >
              <ClipboardList className="w-4 h-4" /> Place Lab Order
            </button>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab("orders")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 flex items-center gap-2 ${
              activeTab === "orders"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            <ClipboardList className="w-4 h-4" /> Requisition Queue ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("catalog")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 flex items-center gap-2 ${
              activeTab === "catalog"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            <FlaskConical className="w-4 h-4" /> Diagnostic Catalog ({tests.length})
          </button>
        </div>

        {activeTab === "orders" ? (
          <>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search lab orders by reference or clinical diagnosis..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full sm:w-56 px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200"
              >
                <option value="ALL">All Statuses</option>
                <option value="ORDERED">Order Placed</option>
                <option value="SAMPLE_COLLECTED">Sample Collected</option>
                <option value="PROCESSING">In Analysis</option>
                <option value="PENDING_VERIFICATION">Pending Verification</option>
                <option value="COMPLETED">Verified & Released</option>
              </select>
            </div>

            {/* Orders List */}
            {loading ? (
              <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Loading laboratory requisitions...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <FlaskConical className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500 dark:text-slate-400">No laboratory orders found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const patient = patients.find((p) => p.id === order.patient_id);
                  const doctor = doctors.find((d) => d.id === order.doctor_id);

                  return (
                    <div
                      key={order.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:border-indigo-200 dark:hover:border-indigo-900/50 transition-colors"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
                              {order.order_number}
                            </span>
                            {getStatusBadge(order.status)}
                            <span
                              className={`px-2 py-0.5 text-xs font-semibold rounded ${
                                order.priority === "STAT"
                                  ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                                  : order.priority === "URGENT"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                              }`}
                            >
                              {order.priority}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            Patient: {patient ? `${patient.first_name} ${patient.last_name} (${patient.patient_id})` : "General Inpatient"}
                          </div>
                          <div className="text-xs text-slate-500">
                            Requested by: Dr. {doctor?.user?.full_name || "Resident Physician"} • Ordered: {formatDate(order.order_date)}
                          </div>
                        </div>

                        {/* Workflow Actions */}
                        <div className="flex flex-wrap items-center gap-2">
                          {order.status === "ORDERED" && (
                            <button
                              onClick={() => handleStatusUpdate(order.id, "SAMPLE_COLLECTED")}
                              className="px-3 py-1.5 text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white rounded-md shadow-sm"
                            >
                              Mark Sample Collected
                            </button>
                          )}
                          {order.status === "SAMPLE_COLLECTED" && (
                            <button
                              onClick={() => handleStatusUpdate(order.id, "PROCESSING")}
                              className="px-3 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow-sm"
                            >
                              Begin Processing
                            </button>
                          )}
                          {(order.status === "PROCESSING" || order.status === "SAMPLE_COLLECTED") && (
                            <button
                              onClick={() => {
                                setSelectedOrder(order);
                                setShowAddResultModal(true);
                              }}
                              className="px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-md shadow-sm flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" /> Record Analyte Result
                            </button>
                          )}
                          {order.status === "PENDING_VERIFICATION" && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setShowAddResultModal(true);
                                }}
                                className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-md"
                              >
                                + Add Parameter
                              </button>
                              <button
                                onClick={() => handleVerifyOrder(order.id)}
                                className="px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-md shadow-sm flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" /> Sign & Release
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleDownloadPDF(order.id, order.order_number)}
                            className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" /> PDF Report
                          </button>
                        </div>
                      </div>

                      {/* Clinical Notes */}
                      {order.clinical_notes && (
                        <div className="mt-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">Clinical Indication:</span> {order.clinical_notes}
                        </div>
                      )}

                      {/* Results Table */}
                      <div className="mt-4">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Analyte Results ({order.results?.length || 0})
                        </h4>
                        {order.results && order.results.length > 0 ? (
                          <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-lg">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                                <tr>
                                  <th className="py-2 px-3 font-semibold">Parameter</th>
                                  <th className="py-2 px-3 font-semibold">Measured Value</th>
                                  <th className="py-2 px-3 font-semibold">Reference Range</th>
                                  <th className="py-2 px-3 font-semibold">Status / Flag</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                                {order.results.map((res) => (
                                  <tr key={res.id}>
                                    <td className="py-2 px-3 font-medium">{res.parameter_name}</td>
                                    <td className="py-2 px-3 font-mono font-semibold">
                                      {res.measured_value} {res.unit || ""}
                                    </td>
                                    <td className="py-2 px-3 text-slate-500">{res.reference_range || "N/A"}</td>
                                    <td className="py-2 px-3">{getFlagBadge(res.flag)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400 italic">No parameter readings entered yet.</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* Catalog View */
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tests.map((test) => (
                <div
                  key={test.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded">
                        {test.test_code}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {test.test_name}
                      </h3>
                    </div>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(test.price)}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Specimen:</span>
                      <span className="font-medium">{test.sample_type}</span>
                    </div>
                    {test.normal_range_general && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Reference:</span>
                        <span className="font-mono">{test.normal_range_general} {test.unit}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal: Record Analyte Result */}
        {showAddResultModal && selectedOrder && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Record Result ({selectedOrder.order_number})
                </h3>
                <button
                  onClick={() => setShowAddResultModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddResult} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Parameter Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Fasting Blood Glucose, Platelet Count, Serum Creatinine"
                    value={resultForm.parameter_name}
                    onChange={(e) => setResultForm({ ...resultForm, parameter_name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Measured Value *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 104, 13.5"
                      value={resultForm.measured_value}
                      onChange={(e) => setResultForm({ ...resultForm, measured_value: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., mg/dL, g/dL, %"
                      value={resultForm.unit}
                      onChange={(e) => setResultForm({ ...resultForm, unit: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Reference Range
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., 70 - 100 mg/dL"
                      value={resultForm.reference_range}
                      onChange={(e) => setResultForm({ ...resultForm, reference_range: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Clinical Flag
                    </label>
                    <select
                      value={resultForm.flag}
                      onChange={(e) => setResultForm({ ...resultForm, flag: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="NORMAL">NORMAL (Within Range)</option>
                      <option value="HIGH">HIGH (Elevated)</option>
                      <option value="LOW">LOW (Decreased)</option>
                      <option value="CRITICAL">CRITICAL (Panic Value)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Technician Observation Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Sample condition, hemolyzed flag, or calibration remarks..."
                    value={resultForm.technician_notes}
                    onChange={(e) => setResultForm({ ...resultForm, technician_notes: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowAddResultModal(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm"
                  >
                    Save Result
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: New Lab Order */}
        {showNewOrderModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Place Laboratory Order</h3>
                <button onClick={() => setShowNewOrderModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateOrder} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Select Patient *
                  </label>
                  <select
                    required
                    value={orderForm.patient_id}
                    onChange={(e) => setOrderForm({ ...orderForm, patient_id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">-- Choose Patient --</option>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.first_name} {p.last_name} ({p.patient_id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ordering Physician *
                  </label>
                  <select
                    required
                    value={orderForm.doctor_id}
                    onChange={(e) => setOrderForm({ ...orderForm, doctor_id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">-- Choose Doctor --</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        Dr. {d.user?.full_name || "Doctor"} ({d.specialization})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Priority Level
                  </label>
                  <select
                    value={orderForm.priority}
                    onChange={(e) => setOrderForm({ ...orderForm, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="ROUTINE">ROUTINE (Standard turnaround)</option>
                    <option value="URGENT">URGENT (Expedited)</option>
                    <option value="STAT">STAT (Immediate Critical analysis)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Clinical Notes & Diagnostic Suspicions
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Suspected anemia, fever workup, pre-op clearance..."
                    value={orderForm.clinical_notes}
                    onChange={(e) => setOrderForm({ ...orderForm, clinical_notes: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowNewOrderModal(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm"
                  >
                    Create Requisition
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Add Test to Catalog */}
        {showAddTestModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Diagnostic Test</h3>
                <button onClick={() => setShowAddTestModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTest} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Test Code *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., CBC-01, LFT-02"
                      value={testForm.test_code}
                      onChange={(e) => setTestForm({ ...testForm, test_code: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Sample Type *
                    </label>
                    <select
                      value={testForm.sample_type}
                      onChange={(e) => setTestForm({ ...testForm, sample_type: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="Blood">Blood (Serum/Plasma)</option>
                      <option value="Urine">Urine</option>
                      <option value="Swab">Nasopharyngeal Swab</option>
                      <option value="Sputum">Sputum</option>
                      <option value="CSF">Cerebrospinal Fluid</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Test Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Complete Blood Count with Differential"
                    value={testForm.test_name}
                    onChange={(e) => setTestForm({ ...testForm, test_name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Tariff Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={testForm.price}
                      onChange={(e) => setTestForm({ ...testForm, price: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Turnaround (Hours)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={testForm.turnaround_hours}
                      onChange={(e) => setTestForm({ ...testForm, turnaround_hours: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowAddTestModal(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm"
                  >
                    Add Test to Catalog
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
