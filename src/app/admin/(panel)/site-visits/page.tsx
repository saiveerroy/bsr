"use client";

import { useEffect, useState, useCallback } from "react";
import { Calendar, List, Loader2, Phone, X } from "lucide-react";
import { buildTelUrl, formatDate, humanizeEnum, statusBadgeStyle } from "@/lib/format";

type VisitItem = {
  id: string;
  bookingCode: string;
  customerName: string;
  mobile: string;
  email: string | null;
  propertyName: string | null;
  preferredDate: string;
  preferredTime: string;
  visitorsCount: number;
  requirements: string | null;
  status: string;
  assignedToId: string | null;
  assignedTo?: { id: string; name: string } | null;
  customerFeedback: string | null;
  adminNotes: string | null;
  history: Array<{ at: string; by?: string; status: string; note: string }> | null;
};

type StaffMember = { id: string; name: string };
const VISIT_STATUSES = ["REQUESTED", "CONFIRMED", "RESCHEDULED", "COMPLETED", "CANCELLED"];

export default function AdminSiteVisitsPage() {
  const [items, setItems] = useState<VisitItem[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [view, setView] = useState<"list" | "calendar">("list");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<VisitItem | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [feedback, setFeedback] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter) qs.set("status", statusFilter);
      if (fromDate) qs.set("fromDate", fromDate);
      const [vRes, sRes] = await Promise.all([
        fetch(`/api/site-visits?${qs.toString()}`),
        fetch("/api/admin/staff"),
      ]);
      setItems((await vRes.json()).items || []);
      setStaff((await sRes.json()).items || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, fromDate]);

  useEffect(() => {
    load();
  }, [load]);

  const patchVisit = async (id: string, body: Record<string, unknown>) => {
    const res = await fetch(`/api/site-visits/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const json = await res.json();
      setItems((prev) => prev.map((it) => (it.id === id ? json.item : it)));
      if (selected?.id === id) setSelected(json.item);
    }
  };

  // Group visits by date for Calendar Agenda View
  const groupedByDate = items.reduce<Record<string, VisitItem[]>>((acc, item) => {
    const key = item.preferredDate.slice(0, 10);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-bsr-green">Site Visit Management</h1>
          <p className="text-xs text-bsr-muted">
            Confirm, reschedule, assign sales executives, and record customer visit feedback.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              view === "list" ? "bg-bsr-green text-white" : "text-slate-600"
            }`}
          >
            <List className="h-3.5 w-3.5" /> List View
          </button>
          <button
            type="button"
            onClick={() => setView("calendar")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              view === "calendar" ? "bg-bsr-green text-white" : "text-slate-600"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" /> Calendar View
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-bsr w-48"
        >
          <option value="">All Statuses</option>
          {VISIT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {humanizeEnum(s)}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="input-bsr w-48"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-bsr-green" />
        </div>
      ) : view === "calendar" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Object.entries(groupedByDate).map(([dateKey, dayVisits]) => (
            <div
              key={dateKey}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-extrabold text-bsr-green">{formatDate(dateKey)}</h3>
                <span className="rounded-full bg-bsr-green-soft px-2.5 py-0.5 text-[11px] font-bold text-bsr-green">
                  {dayVisits.length} Visits
                </span>
              </div>
              <div className="mt-3 space-y-2.5">
                {dayVisits.map((v) => (
                  <div key={v.id} className="rounded-xl bg-bsr-bg p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-bsr-dark">{v.customerName}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeStyle(
                          v.status
                        )}`}
                      >
                        {humanizeEnum(v.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-bsr-muted">
                      {v.preferredTime} • {v.propertyName || "General Visit"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
              <thead className="bg-slate-50 font-bold text-bsr-muted">
                <tr>
                  <th className="px-4 py-3">Booking / Visitor</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Schedule</th>
                  <th className="px-4 py-3">Sales Executive</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((v) => (
                  <tr key={v.id} className="hover:bg-bsr-bg/50">
                    <td className="px-4 py-3">
                      <span className="block text-[10px] font-bold text-bsr-green">
                        {v.bookingCode}
                      </span>
                      <p className="font-bold text-bsr-dark">{v.customerName}</p>
                      <p className="text-[11px] text-bsr-muted">
                        {v.mobile} • {v.visitorsCount} visitors
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium text-bsr-dark">
                      {v.propertyName || "General Visit"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-bsr-dark">{formatDate(v.preferredDate)}</p>
                      <p className="text-[11px] text-bsr-muted">{v.preferredTime}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={v.assignedToId || ""}
                        onChange={(e) =>
                          patchVisit(v.id, { assignedToId: e.target.value || null })
                        }
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px]"
                      >
                        <option value="">Unassigned</option>
                        {staff.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={v.status}
                        onChange={(e) => patchVisit(v.id, { status: e.target.value })}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusBadgeStyle(
                          v.status
                        )}`}
                      >
                        {VISIT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {humanizeEnum(s)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={buildTelUrl(v.mobile)}
                          className="rounded-lg border border-slate-200 p-1.5 text-bsr-green"
                        >
                          <Phone className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(v);
                            setRescheduleDate(v.preferredDate.slice(0, 10));
                            setRescheduleTime(v.preferredTime);
                            setFeedback(v.customerFeedback || "");
                            setAdminNotes(v.adminNotes || "");
                          }}
                          className="rounded-lg bg-bsr-green px-2.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          Details / Reschedule
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-bsr-green">{selected.bookingCode}</span>
                <h2 className="text-lg font-bold">{selected.customerName}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await patchVisit(selected.id, {
                  preferredDate: rescheduleDate,
                  preferredTime: rescheduleTime,
                  customerFeedback: feedback,
                  adminNotes,
                  status:
                    rescheduleDate !== selected.preferredDate.slice(0, 10)
                      ? "RESCHEDULED"
                      : selected.status,
                });
                setSelected(null);
              }}
              className="mt-4 space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Visit Date</label>
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="input-bsr"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Time Slot</label>
                  <input
                    value={rescheduleTime}
                    onChange={(e) => setRescheduleTime(e.target.value)}
                    className="input-bsr"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Customer Feedback</label>
                <textarea
                  rows={2}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Admin Coordination Notes</label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="input-bsr"
                />
              </div>
              <button type="submit" className="btn-bsr-green w-full text-xs">
                Save Visit Updates
              </button>
            </form>

            {Array.isArray(selected.history) && selected.history.length > 0 && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-bold uppercase text-bsr-muted">Booking History</h3>
                <div className="mt-2 space-y-2">
                  {selected.history.map((h, i) => (
                    <div key={i} className="rounded-lg bg-bsr-bg p-2.5 text-xs">
                      <span className="font-bold text-bsr-green">{h.status}</span> — {h.note}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
