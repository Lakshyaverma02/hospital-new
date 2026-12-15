"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Send,
  MessageSquare,
  ShieldAlert,
  PhoneCall,
  Mail,
  CheckCircle2,
  FileQuestion,
  LifeBuoy,
} from "lucide-react";
import { AppShell } from "@/components/Layout/AppShell";

interface FAQItem {
  question: string;
  answer: string;
  category: "GENERAL" | "REGISTRATION" | "EMR" | "LAB" | "PHARMACY" | "BILLING" | "TQM";
}

const FAQS: FAQItem[] = [
  {
    category: "REGISTRATION",
    question: "How does MediFlow prevent duplicate patient registrations?",
    answer: "MediFlow incorporates a Poka-Yoke error-proofing engine. When entering patient phone numbers, it strips non-digit characters and standardizes them into 10-digit integers. It runs real-time candidate screening against existing records. If an identical phone number or matching name + DOB combination exists, a warning banner alerts the receptionist before a duplicate can be inserted.",
  },
  {
    category: "REGISTRATION",
    question: "What should I do if a duplicate patient was mistakenly created?",
    answer: "Use the 'Merge Records' utility on the Patients page. Select the secondary duplicate record and specify the Master Target ID. MediFlow safely transfers all historical appointments, clinical EMRs, lab tests, and invoices to the master profile while archiving the duplicate record with full audit lineage.",
  },
  {
    category: "EMR",
    question: "Why can't I edit an EMR record once it has been signed?",
    answer: "Under healthcare compliance standards and TQM governance, finalized medical records are legally binding and immutable. To correct or update a signed EMR, doctors use the 'Append Clinical Amendment' feature, which preserves the original record while logging the timestamped amendment with clinical justification.",
  },
  {
    category: "EMR",
    question: "How is patient waiting time measured and tracked?",
    answer: "Waiting time is calculated automatically as the exact difference in minutes between the receptionist's 'Check In' timestamp and the doctor's 'Start Consultation' timestamp. It is monitored live on the Dashboard and feeds directly into the Critical to Quality (CTQ) waiting metric.",
  },
  {
    category: "LAB",
    question: "What causes a lab result to be flagged as 'CRITICAL'?",
    answer: "When entering analyte measurements, technician values that exceed physiological safe thresholds (e.g. Potassium > 6.0 mEq/L or Blood Glucose < 45 mg/dL) are flagged as CRITICAL panic values. These are visually highlighted in bold red and require immediate verified release.",
  },
  {
    category: "PHARMACY",
    question: "How does the pharmacy module alert staff to expired or low-stock medicines?",
    answer: "Every pharmaceutical batch records a lot number and expiration date. Batches expiring within 30 days are highlighted with an amber warning, and expired batches are prevented from being dispensed. Furthermore, when inventory falls below the designated Reorder Level, a TQM stock discrepancy alert is generated.",
  },
  {
    category: "BILLING",
    question: "Can an invoice be modified after it is generated?",
    answer: "Itemized tariffs on pending invoices can be updated before payment. Once payment is recorded, the transaction is cryptographically ledgered. If financial corrections are necessary, an authorized billing supervisor can issue an official refund or dispute note.",
  },
  {
    category: "TQM",
    question: "How is the Risk Priority Number (RPN) calculated in the FMEA module?",
    answer: "RPN is calculated according to the automotive/clinical TQM standard: RPN = Severity (1-10) x Occurrence (1-10) x Detection (1-10). Any failure mode with RPN >= 100 is classified as high-priority risk and triggers mandatory mitigation countermeasures.",
  },
];

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  // Ticket Form
  const [ticketForm, setTicketForm] = useState({
    subject: "",
    category: "Technical Issue",
    priority: "MEDIUM",
    description: "",
  });
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ticketId = `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedTicket(ticketId);
    setTicketForm({
      subject: "",
      category: "Technical Issue",
      priority: "MEDIUM",
      description: "",
    });
  };

  const filteredFaqs = FAQS.filter((faq) => {
    const matchesCategory = selectedCategory === "ALL" || faq.category === selectedCategory;
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = [
    { key: "ALL", label: "All Topics" },
    { key: "REGISTRATION", label: "Registration & Poka-Yoke" },
    { key: "EMR", label: "Clinical EMR" },
    { key: "LAB", label: "Laboratory" },
    { key: "PHARMACY", label: "Pharmacy & Formulary" },
    { key: "BILLING", label: "Billing & Tariffs" },
    { key: "TQM", label: "TQM Quality Framework" },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                Documentation Goal Q10
              </span>
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                Support & FAQs
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <LifeBuoy className="w-7 h-7 text-indigo-600" />
              MediFlow Help, FAQs & Support Center
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Frequently asked questions, clinical troubleshooting, and hospital technical support desk
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-2xl">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search help topics, error messages, or clinical protocols..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white shadow-xs"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => setSelectedCategory(c.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === c.key
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Main Grid: FAQs & Ticket Submission Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* FAQ Accordion Column */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2 mb-2">
              <FileQuestion className="w-5 h-5 text-indigo-600" />
              Frequently Asked Questions ({filteredFaqs.length})
            </h3>

            {filteredFaqs.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-xs">
                No matching answers found for "{searchQuery}". Please submit a support ticket.
              </div>
            ) : (
              filteredFaqs.map((faq, idx) => {
                const isExpanded = expandedIndex === idx;

                return (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs"
                  >
                    <button
                      onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                      className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {faq.question}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800/60 leading-relaxed bg-slate-50/50 dark:bg-slate-800/20">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Support Ticket Submission Column */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-teal-600" />
                Submit Support Ticket
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct inquiry to the MediFlow Technical Operations team. Response SLA &lt; 2 hours.
              </p>

              {submittedTicket ? (
                <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                    Ticket Received Successfully
                  </h4>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300">
                    Reference ID: <span className="font-mono font-bold">{submittedTicket}</span>
                  </p>
                  <button
                    onClick={() => setSubmittedTicket(null)}
                    className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    Submit another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleTicketSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Subject / Issue Summary *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cannot print lab diagnostic PDF"
                      value={ticketForm.subject}
                      onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Category
                      </label>
                      <select
                        value={ticketForm.category}
                        onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      >
                        <option value="Technical Issue">Technical Issue</option>
                        <option value="EMR Correction">EMR Correction</option>
                        <option value="Billing Discrepancy">Billing Discrepancy</option>
                        <option value="Hardware / Token">Hardware / Token</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Urgency
                      </label>
                      <select
                        value={ticketForm.priority}
                        onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      >
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH (Affects OPD)</option>
                        <option value="CRITICAL">CRITICAL (Emergency)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Detailed Description *
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Please specify error messages or patient identifiers involved..."
                      value={ticketForm.description}
                      onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold shadow-sm flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" /> Dispatch Ticket
                  </button>
                </form>
              )}
            </div>

            {/* Direct Contact Emergency Box */}
            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-indigo-600" /> Hospital IT Operations Hotline
              </h4>
              <p className="text-slate-500 dark:text-slate-400">
                Extension: <strong className="text-slate-800 dark:text-slate-200 font-mono">x4490 (IT Helpdesk)</strong>
              </p>
              <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" />
                <span>support@mediflow-health.com</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
