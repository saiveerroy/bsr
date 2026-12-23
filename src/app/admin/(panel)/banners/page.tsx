"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { FileUploadField } from "@/components/admin/FileUploadField";

type BannerItem = {
  id: string;
  title: string;
  highlightText: string | null;
  subtitle: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  imageUrl: string;
  placement: string;
  isActive: boolean;
  sortOrder: number;
};

export default function AdminBannersPage() {
  const [items, setItems] = useState<BannerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    title: "",
    highlightText: "",
    subtitle: "",
    ctaText: "Explore Properties",
    ctaLink: "/properties",
    secondaryCtaText: "Contact Us",
    secondaryCtaLink: "/contact",
    imageUrl: "/images/hero-villa.jpg",
    placement: "HERO",
    sortOrder: 5,
  });

  const load = () => {
    setLoading(true);
    fetch("/api/banners?all=true")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setNotice("Banner added.");
      setForm({ ...form, title: "", highlightText: "", subtitle: "" });
      load();
    }
  };

  const toggle = async (item: BannerItem) => {
    await fetch(`/api/banners/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this banner?")) return;
    await fetch(`/api/banners/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">Banner Management</h1>
        <p className="text-xs text-bsr-muted">
          Control homepage hero carousel slides and promotional banners without editing code.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <form
        onSubmit={create}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3"
      >
        <input
          required
          placeholder="Headline (e.g. Keys to Your) *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="input-bsr"
        />
        <input
          placeholder="Highlighted Words (e.g. Dream Home)"
          value={form.highlightText}
          onChange={(e) => setForm({ ...form, highlightText: e.target.value })}
          className="input-bsr"
        />
        <select
          value={form.placement}
          onChange={(e) => setForm({ ...form, placement: e.target.value })}
          className="input-bsr"
        >
          <option value="HERO">Hero Carousel</option>
          <option value="PROMO">Promotional Banner</option>
        </select>
        <input
          placeholder="Supporting Subtitle"
          value={form.subtitle}
          onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          className="input-bsr sm:col-span-2"
        />
        <div className="flex gap-2">
          <input
            placeholder="CTA Text"
            value={form.ctaText}
            onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
            className="input-bsr flex-1"
          />
          <input
            placeholder="CTA Link"
            value={form.ctaLink}
            onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
            className="input-bsr w-32"
          />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <input
            required
            placeholder="Banner Image URL"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="input-bsr flex-1"
          />
          <FileUploadField
            folder="banners"
            label="Upload Image"
            onUploaded={(url) => setForm({ ...form, imageUrl: url })}
          />
        </div>
        <button type="submit" className="btn-bsr-red text-xs">
          <Plus className="h-4 w-4" /> Add Banner
        </button>
      </form>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-bsr-green" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((b) => (
            <div
              key={b.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="relative h-40">
                <Image src={b.imageUrl} alt={b.title} fill className="object-cover" />
                <span className="absolute left-3 top-3 rounded-full bg-bsr-green px-2.5 py-0.5 text-[10px] font-bold text-white">
                  {b.placement} • Order #{b.sortOrder}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-bsr-dark">
                  {b.title} <span className="text-bsr-red">{b.highlightText}</span>
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-bsr-muted">{b.subtitle}</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => toggle(b)}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      b.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {b.isActive ? "Active on Homepage" : "Disabled"}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(b.id)}
                    className="rounded-lg border border-slate-200 p-1.5 text-bsr-red hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
