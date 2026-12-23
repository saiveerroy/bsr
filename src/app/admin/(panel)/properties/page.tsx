"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Archive,
  CheckCircle2,
  Edit,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { formatPrice, humanizeEnum, statusBadgeStyle } from "@/lib/format";

type AdminProp = {
  id: string;
  title: string;
  slug: string;
  location: string;
  price: number;
  priceUnit: string;
  area: number;
  areaUnit: string;
  availableUnits: number | null;
  status: string;
  isPublished: boolean;
  isFeatured: boolean;
  isArchived: boolean;
  category: { name: string };
  images: Array<{ url: string }>;
};

export default function AdminPropertiesPage() {
  const [items, setItems] = useState<AdminProp[]>([]);
  const [q, setQ] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ admin: "true", limit: "50" });
      if (q.trim()) qs.set("q", q.trim());
      if (showArchived) qs.set("archived", "true");
      const res = await fetch(`/api/properties?${qs.toString()}`);
      const json = await res.json();
      setItems(json.items || []);
    } finally {
      setLoading(false);
    }
  }, [q, showArchived]);

  useEffect(() => {
    load();
  }, [load]);

  const quickUpdate = async (id: string, action: string, payload: Record<string, unknown>) => {
    const res = await fetch(`/api/properties/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _quickAction: action, ...payload }),
    });
    if (res.ok) {
      setNotice("Property updated.");
      load();
      setTimeout(() => setNotice(""), 2500);
    } else {
      const d = await res.json();
      alert(d.error || "Update failed.");
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Permanently delete "${title}"? This action cannot be undone.`)) return;
    const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice("Property permanently deleted.");
      load();
    } else {
      const d = await res.json();
      alert(d.error || "Delete failed.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-bsr-green">Property Management</h1>
          <p className="text-xs text-bsr-muted">
            Add, edit, publish, unpublish, feature, mark as sold, archive, or delete listings.
          </p>
        </div>
        <Link href="/admin/properties/new" className="btn-bsr-red text-xs">
          <Plus className="h-4 w-4" /> Add New Property
        </Link>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2.5 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, location, or project..."
            className="input-bsr pl-9"
          />
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-bsr-dark">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          Include Archived
        </label>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-bsr-green" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center text-sm text-bsr-muted">No properties found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
              <thead className="bg-slate-50 font-bold text-bsr-muted">
                <tr>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price / Area</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((p) => (
                  <tr key={p.id} className="hover:bg-bsr-bg/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          <Image
                            src={p.images?.[0]?.url || "/images/hero-villa.jpg"}
                            alt={p.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-bsr-dark max-w-[240px]">{p.title}</p>
                          <p className="truncate text-[11px] text-bsr-muted">{p.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-bsr-green">{p.category.name}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-bsr-red">{formatPrice(p.price, p.priceUnit)}</p>
                      <p className="text-[11px] text-bsr-muted">
                        {p.area} {p.areaUnit} • {p.availableUnits ?? 0} units
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={p.status}
                        onChange={(e) => quickUpdate(p.id, "status", { status: e.target.value })}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusBadgeStyle(
                          p.status
                        )}`}
                      >
                        <option value="AVAILABLE">Available</option>
                        <option value="SOLD">Sold</option>
                        <option value="RESERVED">Reserved</option>
                        <option value="UNDER_CONSTRUCTION">Under Construction</option>
                        <option value="UPCOMING">Upcoming</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            quickUpdate(p.id, "publish", { isPublished: !p.isPublished })
                          }
                          title={p.isPublished ? "Unpublish" : "Publish"}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            p.isPublished
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {p.isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {p.isPublished ? "Live" : "Draft"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            quickUpdate(p.id, "feature", { isFeatured: !p.isFeatured })
                          }
                          title="Toggle Featured"
                          className={`rounded-full p-1.5 ${
                            p.isFeatured
                              ? "bg-orange-50 text-bsr-orange"
                              : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          <Star className={`h-3.5 w-3.5 ${p.isFeatured ? "fill-current" : ""}`} />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/properties/${p.id}/edit`}
                          className="rounded-lg border border-slate-200 p-1.5 text-bsr-dark hover:border-bsr-green hover:text-bsr-green"
                          title="Edit Property"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            quickUpdate(p.id, "archive", { isArchived: !p.isArchived })
                          }
                          className="rounded-lg border border-slate-200 p-1.5 text-amber-600 hover:bg-amber-50"
                          title={p.isArchived ? "Restore" : "Archive"}
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id, p.title)}
                          className="rounded-lg border border-slate-200 p-1.5 text-bsr-red hover:bg-red-50"
                          title="Delete Permanently"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
    </div>
  );
}
