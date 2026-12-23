"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Plus, Star, Trash2 } from "lucide-react";

type TestimonialItem = {
  id: string;
  customerName: string;
  customerRole: string | null;
  location: string | null;
  rating: number;
  content: string;
  isApproved: boolean;
  isFeatured: boolean;
};

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    customerName: "",
    customerRole: "",
    location: "",
    rating: 5,
    content: "",
    isApproved: true,
    isFeatured: true,
  });

  const load = () => {
    setLoading(true);
    fetch("/api/testimonials?all=true")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setNotice("Testimonial added.");
      setForm({ ...form, customerName: "", customerRole: "", location: "", content: "" });
      load();
    }
  };

  const toggle = async (id: string, body: Record<string, unknown>) => {
    await fetch(`/api/testimonials/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete testimonial?")) return;
    await fetch(`/api/testimonials/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">Customer Testimonials</h1>
        <p className="text-xs text-bsr-muted">
          Only admin-approved testimonials appear on the public website.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <form
        onSubmit={create}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            required
            placeholder="Customer Name *"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            className="input-bsr"
          />
          <input
            placeholder="Buyer Category (e.g. Plot Owner)"
            value={form.customerRole}
            onChange={(e) => setForm({ ...form, customerRole: e.target.value })}
            className="input-bsr"
          />
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="input-bsr"
          />
          <select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
            className="input-bsr"
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} Stars
              </option>
            ))}
          </select>
        </div>
        <textarea
          rows={3}
          required
          placeholder="Verified customer feedback *"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="input-bsr"
        />
        <button type="submit" className="btn-bsr-red text-xs">
          <Plus className="h-4 w-4" /> Add Approved Testimonial
        </button>
      </form>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-bsr-green" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-bsr-dark">{t.customerName}</h3>
                  <p className="text-xs text-bsr-muted">
                    {[t.customerRole, t.location].filter(Boolean).join(" • ")}
                  </p>
                </div>
                <div className="flex text-bsr-orange">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-700">{t.content}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggle(t.id, { isApproved: !t.isApproved })}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      t.isApproved
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {t.isApproved ? "Approved" : "Pending Approval"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(t.id, { isFeatured: !t.isFeatured })}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      t.isFeatured
                        ? "bg-orange-50 text-bsr-orange"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {t.isFeatured ? "Featured" : "Standard"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(t.id)}
                  className="rounded-lg border border-slate-200 p-1.5 text-bsr-red hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
