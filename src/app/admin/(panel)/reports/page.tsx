"use client";

import { useEffect, useState, useCallback } from "react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Download, FileSpreadsheet, FileText, Loader2, Printer } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDate, humanizeEnum } from "@/lib/format";

type ReportResponse = {
  summary: {
    totalEnquiries: number;
    convertedLeads: number;
    conversionRate: number;
    totalSiteVisits: number;
    completedVisits: number;
    totalProperties: number;
    availableProperties: number;
    totalFollowUps: number;
  };
  leadStatusBreakdown: Array<{ status: string; count: number }>;
  categoryEnquiries: Array<{ category: string; count: number }>;
  propertyAvailability: Array<{ status: string; count: number }>;
  staffFollowUps: Array<{ staff: string; count: number }>;
  enquiries: Array<{
    trackingId: string;
    fullName: string;
    mobile: string;
    propertyName: string | null;
    categoryName: string | null;
    budgetRange: string | null;
    status: string;
    createdAt: string;
    assignedTo?: { name: string } | null;
  }>;
  siteVisits: Array<{
    bookingCode: string;
    customerName: string;
    mobile: string;
    propertyName: string | null;
    preferredDate: string;
    preferredTime: string;
    status: string;
  }>;
};

export default function AdminReportsPage() {
  const [range, setRange] = useState("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ range });
      if (range === "custom" && from) {
        qs.set("from", from);
        if (to) qs.set("to", to);
      }
      const res = await fetch(`/api/admin/reports?${qs.toString()}`);
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [range, from, to]);

  useEffect(() => {
    if (range !== "custom" || from) load();
  }, [load, range, from]);

  const exportExcel = () => {
    if (!data) return;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([data.summary]),
      "Summary"
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        data.enquiries.map((e) => ({
          "Tracking ID": e.trackingId,
          Customer: e.fullName,
          Mobile: e.mobile,
          Property: e.propertyName || e.categoryName || "General",
          Budget: e.budgetRange || "",
          Status: humanizeEnum(e.status),
          Staff: e.assignedTo?.name || "Unassigned",
          Date: formatDate(e.createdAt),
        }))
      ),
      "Enquiries"
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        data.siteVisits.map((v) => ({
          "Booking Code": v.bookingCode,
          Customer: v.customerName,
          Mobile: v.mobile,
          Property: v.propertyName || "General",
          Date: formatDate(v.preferredDate),
          Slot: v.preferredTime,
          Status: humanizeEnum(v.status),
        }))
      ),
      "Site Visits"
    );
    XLSX.writeFile(wb, `BSR-Developers-Report-${range}.xlsx`);
  };

  const exportPDF = () => {
    if (!data) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(6, 75, 43);
    doc.text("BSR Developers — Business & Lead Report", 14, 18);
    doc.setFontSize(10);
    doc.setTextColor(90, 90, 90);
    doc.text(`Period Filter: ${range.toUpperCase()} | Generated: ${new Date().toLocaleString("en-IN")}`, 14, 25);

    autoTable(doc, {
      startY: 32,
      head: [["Metric", "Value"]],
      body: [
        ["Total Enquiries", String(data.summary.totalEnquiries)],
        ["Converted Leads", `${data.summary.convertedLeads} (${data.summary.conversionRate}%)`],
        ["Site Visits", `${data.summary.totalSiteVisits} (${data.summary.completedVisits} completed)`],
        ["Available Properties", `${data.summary.availableProperties} / ${data.summary.totalProperties}`],
        ["Staff Follow-ups Logged", String(data.summary.totalFollowUps)],
      ],
      headStyles: { fillColor: [6, 75, 43] },
    });

    const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 90;
    autoTable(doc, {
      startY: finalY + 10,
      head: [["Tracking ID", "Customer", "Mobile", "Property", "Status", "Date"]],
      body: data.enquiries.slice(0, 40).map((e) => [
        e.trackingId,
        e.fullName,
        e.mobile,
        e.propertyName || e.categoryName || "General",
        humanizeEnum(e.status),
        formatDate(e.createdAt),
      ]),
      headStyles: { fillColor: [201, 0, 0] },
    });

    doc.save(`BSR-Developers-Report-${range}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-bsr-green">Reports &amp; Analytics</h1>
          <p className="text-xs text-bsr-muted">
            Live database reports with Excel, PDF, and print export.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportExcel} className="btn-bsr-green py-2 text-xs">
            <FileSpreadsheet className="h-4 w-4" /> Export Excel
          </button>
          <button type="button" onClick={exportPDF} className="btn-bsr-red py-2 text-xs">
            <FileText className="h-4 w-4" /> Export PDF
          </button>
          <button type="button" onClick={() => window.print()} className="btn-bsr-outline py-2 text-xs">
            <Printer className="h-4 w-4" /> Print Report
          </button>
        </div>
      </div>

      {/* Date Range Filters */}
      <div className="no-print flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4">
        {[
          { id: "today", label: "Today" },
          { id: "week", label: "This Week" },
          { id: "month", label: "This Month" },
          { id: "year", label: "This Year" },
          { id: "custom", label: "Custom Range" },
        ].map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setRange(btn.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              range === btn.id
                ? "bg-bsr-green text-white"
                : "border border-slate-200 bg-bsr-bg text-bsr-dark hover:border-bsr-green"
            }`}
          >
            {btn.label}
          </button>
        ))}

        {range === "custom" && (
          <div className="flex items-center gap-2 ml-2">
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input-bsr w-40 py-1.5 text-xs" />
            <span className="text-xs">to</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input-bsr w-40 py-1.5 text-xs" />
            <button type="button" onClick={load} className="btn-bsr-red py-1.5 text-xs">
              Apply
            </button>
          </div>
        )}
      </div>

      {loading || !data ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-bsr-green" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-bsr-muted">Total Enquiries</p>
              <p className="mt-1 text-2xl font-extrabold text-bsr-dark">{data.summary.totalEnquiries}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-bsr-muted">Lead Conversions</p>
              <p className="mt-1 text-2xl font-extrabold text-bsr-green">
                {data.summary.convertedLeads} ({data.summary.conversionRate}%)
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-bsr-muted">Site Visits</p>
              <p className="mt-1 text-2xl font-extrabold text-bsr-red">
                {data.summary.totalSiteVisits} ({data.summary.completedVisits} Done)
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-bsr-muted">Property Availability</p>
              <p className="mt-1 text-2xl font-extrabold text-bsr-orange">
                {data.summary.availableProperties} / {data.summary.totalProperties}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold text-bsr-green">Category-wise Enquiries</h2>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categoryEnquiries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#C90000" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold text-bsr-green">Property Availability &amp; Staff Follow-ups</h2>
              <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <p className="font-bold text-bsr-muted">By Availability Status</p>
                  {data.propertyAvailability.map((p) => (
                    <div key={p.status} className="flex justify-between rounded-lg bg-bsr-bg px-3 py-2">
                      <span>{humanizeEnum(p.status)}</span>
                      <strong>{p.count}</strong>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <p className="font-bold text-bsr-muted">Staff Follow-ups</p>
                  {data.staffFollowUps.length === 0 ? (
                    <p className="text-bsr-muted">No follow-ups in this range.</p>
                  ) : (
                    data.staffFollowUps.map((s) => (
                      <div key={s.staff} className="flex justify-between rounded-lg bg-bsr-bg px-3 py-2">
                        <span>{s.staff}</span>
                        <strong>{s.count}</strong>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Enquiries Report Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <h2 className="text-sm font-bold text-bsr-green">Enquiries Breakdown</h2>
              <span className="inline-flex items-center gap-1 text-xs text-bsr-muted">
                <Download className="h-3.5 w-3.5" /> {data.enquiries.length} rows
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                <thead className="bg-slate-50 font-bold text-bsr-muted">
                  <tr>
                    <th className="px-4 py-2.5">Tracking ID</th>
                    <th className="px-4 py-2.5">Customer</th>
                    <th className="px-4 py-2.5">Property / Category</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.enquiries.map((e) => (
                    <tr key={e.trackingId}>
                      <td className="px-4 py-2.5 font-bold text-bsr-red">{e.trackingId}</td>
                      <td className="px-4 py-2.5">
                        {e.fullName} ({e.mobile})
                      </td>
                      <td className="px-4 py-2.5">{e.propertyName || e.categoryName || "General"}</td>
                      <td className="px-4 py-2.5 font-semibold">{humanizeEnum(e.status)}</td>
                      <td className="px-4 py-2.5 text-bsr-muted">{formatDate(e.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
