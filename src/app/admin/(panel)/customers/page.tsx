"use client";

import { useEffect, useState } from "react";
import { Loader2, Search, Users } from "lucide-react";
import { formatDate } from "@/lib/format";

type CustomerRow = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  _count: { savedProperties: number; enquiries: number; siteVisits: number };
};

export default function AdminCustomersPage() {
  const [items, setItems] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/customers${q ? `?q=${encodeURIComponent(q)}` : ""}`)
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">Registered Customers</h1>
        <p className="text-xs text-bsr-muted">
          View customer accounts, saved property counts, enquiries, and scheduled site visits.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search customer name, email, or phone..."
            className="input-bsr pl-9"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="h-6 w-6 animate-spin text-bsr-green" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-14 text-center text-sm text-bsr-muted">
            <Users className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            No registered customers yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
              <thead className="bg-slate-50 font-bold text-bsr-muted">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Saved</th>
                  <th className="px-4 py-3">Enquiries</th>
                  <th className="px-4 py-3">Site Visits</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-bold text-bsr-dark">{c.name}</td>
                    <td className="px-4 py-3 text-bsr-muted">
                      <p>{c.email || "—"}</p>
                      <p>{c.phone || "—"}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{c._count.savedProperties}</td>
                    <td className="px-4 py-3 font-semibold">{c._count.enquiries}</td>
                    <td className="px-4 py-3 font-semibold">{c._count.siteVisits}</td>
                    <td className="px-4 py-3 text-bsr-muted">{formatDate(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
