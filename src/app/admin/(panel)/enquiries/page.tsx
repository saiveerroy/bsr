"use client";

import { useEffect, useState, useCallback } from "react";
import * as XLSX from "xlsx";
import {
  Download,
  Loader2,
  MessageCircle,
  Phone,
  Search,
  StickyNote,
  X,
} from "lucide-react";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  formatDate,
  formatDateTime,
  humanizeEnum,
  statusBadgeStyle,
} from "@/lib/format";

type LeadItem = {
  id: string;
  trackingId: string;
  fullName: string;
  mobile: string;
  whatsapp: string | null;
  email: string | null;
  propertyName: string | null;
  categoryName: string | null;
  preferredLocation: string | null;
  budgetRange: string | null;
  message: string | null;
  status: string;
  nextFollowUpDate: string | null;
  internalNotes: string | null;
  createdAt: string;
  assignedToId: string | null;
  assignedTo?: { id: string; name: string } | null;
  followUps: Array<{
    id: string;
    channel: string;
    notes: string;
    outcome: string | null;
    createdAt: string;
    adminUser?: { name: string } | null;
  }>;
};

type StaffMember = { id: string; name: string; role: { name: string } };

const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "INTERESTED",
  "FOLLOW_UP_REQUIRED",
  "SITE_VISIT_SCHEDULED",
  "CONVERTED",
  "NOT_INTERESTED",
];

export default function AdminEnquiriesPage() {
  const [items, setItems] = useState<LeadItem[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<LeadItem | null>(null);
  const [followUpNote, setFollowUpNote] = useState("");
  const [followUpChannel, setFollowUpChannel] = useState("CALL");
  const [nextDate, setNextDate] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q.trim()) qs.set("q", q.trim());
      if (statusFilter) qs.set("status", statusFilter);
      const [enqRes, staffRes] = await Promise.all([
        fetch(`/api/enquiries?${qs.toString()}`),
        fetch("/api/admin/staff"),
      ]);
      const enqJson = await enqRes.json();
      const staffJson = await staffRes.json();
      setItems(enqJson.items || []);
      setStaff(staffJson.items || []);
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const updateLead = async (id: string, body: Record<string, unknown>) => {
    const res = await fetch(`/api/enquiries/${id}`, {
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

  const handleSaveFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await updateLead(selected.id, {
        internalNotes,
        nextFollowUpDate: nextDate || null,
        followUpNote,
        followUpChannel,
      });
      setFollowUpNote("");
    } finally {
      setSaving(false);
    }
  };

  const exportExcel = () => {
    const rows = items.map((i) => ({
      "Tracking ID": i.trackingId,
      "Customer Name": i.fullName,
      Mobile: i.mobile,
      Email: i.email || "",
      "Interested Property": i.propertyName || i.categoryName || "",
      Location: i.preferredLocation || "",
      Budget: i.budgetRange || "",
      Status: humanizeEnum(i.status),
      "Assigned Staff": i.assignedTo?.name || "Unassigned",
      "Follow-up Date": i.nextFollowUpDate ? formatDate(i.nextFollowUpDate) : "",
      "Enquiry Date": formatDate(i.createdAt),
      Notes: i.internalNotes || "",
    }));
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "BSR Enquiries");
    XLSX.writeFile(wb, `BSR-Enquiries-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-bsr-green">Enquiry &amp; Lead Management</h1>
          <p className="text-xs text-bsr-muted">
            Track inquiries, assign sales staff, log follow-ups, and export lead sheets.
          </p>
        </div>
        <button type="button" onClick={exportExcel} className="btn-bsr-green text-xs">
          <Download className="h-4 w-4" /> Export Leads (.xlsx)
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, mobile, tracking ID, or property..."
            className="input-bsr pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-bsr w-52"
        >
          <option value="">All Lead Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {humanizeEnum(s)}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-bsr-green" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center text-sm text-bsr-muted">No enquiries match your filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
              <thead className="bg-slate-50 font-bold text-bsr-muted">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Property / Budget</th>
                  <th className="px-4 py-3">Enquiry Date</th>
                  <th className="px-4 py-3">Assigned Staff</th>
                  <th className="px-4 py-3">Follow-up</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((lead) => (
                  <tr key={lead.id} className="hover:bg-bsr-bg/50">
                    <td className="px-4 py-3">
                      <span className="block text-[10px] font-bold text-bsr-red">
                        {lead.trackingId}
                      </span>
                      <p className="font-bold text-bsr-dark">{lead.fullName}</p>
                      <p className="text-[11px] text-bsr-muted">{lead.mobile}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-bsr-dark max-w-[200px] truncate">
                        {lead.propertyName || lead.categoryName || "General Enquiry"}
                      </p>
                      <p className="text-[11px] text-bsr-muted">
                        {[lead.budgetRange, lead.preferredLocation].filter(Boolean).join(" • ") || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-bsr-muted">{formatDate(lead.createdAt)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={lead.assignedToId || ""}
                        onChange={(e) =>
                          updateLead(lead.id, { assignedToId: e.target.value || null })
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px]"
                      >
                        <option value="">Unassigned</option>
                        {staff.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-bsr-muted">
                      {lead.nextFollowUpDate ? formatDate(lead.nextFollowUpDate) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={lead.status}
                        onChange={(e) => updateLead(lead.id, { status: e.target.value })}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusBadgeStyle(
                          lead.status
                        )}`}
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {humanizeEnum(s)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={buildTelUrl(lead.mobile)}
                          title="Call Customer"
                          className="rounded-lg border border-slate-200 p-1.5 text-bsr-green hover:bg-bsr-green-soft"
                        >
                          <Phone className="h-3.5 w-3.5" />
                        </a>
                        <a
                          href={buildWhatsAppUrl(
                            lead.whatsapp || lead.mobile,
                            `Hello ${lead.fullName}, this is BSR Developers following up on your enquiry ${lead.trackingId}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="WhatsApp Customer"
                          className="rounded-lg border border-slate-200 p-1.5 text-emerald-600 hover:bg-emerald-50"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(lead);
                            setInternalNotes(lead.internalNotes || "");
                            setNextDate(
                              lead.nextFollowUpDate ? lead.nextFollowUpDate.slice(0, 10) : ""
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-bsr-green px-2.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          <StickyNote className="h-3 w-3" /> Follow-up ({lead.followUps.length})
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Follow-up & Lead History Drawer Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-bsr-red">{selected.trackingId}</span>
                <h2 className="text-lg font-bold text-bsr-green">{selected.fullName}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            {selected.message && (
              <div className="mt-4 rounded-xl bg-bsr-bg p-3 text-xs text-bsr-dark">
                <span className="font-bold text-bsr-muted">Customer Message:</span>{" "}
                {selected.message}
              </div>
            )}

            <form onSubmit={handleSaveFollowUp} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Internal Notes</label>
                <textarea
                  rows={2}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  className="input-bsr"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Channel</label>
                  <select
                    value={followUpChannel}
                    onChange={(e) => setFollowUpChannel(e.target.value)}
                    className="input-bsr"
                  >
                    <option value="CALL">Phone Call</option>
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="EMAIL">Email</option>
                    <option value="MEETING">In-Person / Site</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Next Follow-up Date</label>
                  <input
                    type="date"
                    value={nextDate}
                    onChange={(e) => setNextDate(e.target.value)}
                    className="input-bsr"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Log New Follow-up Entry</label>
                <textarea
                  rows={2}
                  value={followUpNote}
                  onChange={(e) => setFollowUpNote(e.target.value)}
                  placeholder="Summary of conversation with customer..."
                  className="input-bsr"
                />
              </div>
              <button type="submit" disabled={saving} className="btn-bsr-green w-full text-xs">
                {saving ? "Saving..." : "Save Notes & Log Follow-up"}
              </button>
            </form>

            {/* Lead History */}
            <div className="mt-6 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-bold uppercase text-bsr-muted">Follow-up History</h3>
              <div className="mt-3 space-y-2.5">
                {selected.followUps.length === 0 ? (
                  <p className="text-xs text-bsr-muted">No follow-ups logged yet.</p>
                ) : (
                  selected.followUps.map((f) => (
                    <div key={f.id} className="rounded-xl bg-bsr-bg p-3 text-xs">
                      <div className="flex justify-between font-bold text-bsr-green">
                        <span>
                          {f.channel} — {f.adminUser?.name || "Staff"}
                        </span>
                        <span className="text-[11px] font-normal text-bsr-muted">
                          {formatDateTime(f.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-bsr-dark">{f.notes}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
