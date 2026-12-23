"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { FileUploadField } from "@/components/admin/FileUploadField";

type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  coverImage: string | null;
  accentColor: string;
  sortOrder: number;
  isActive: boolean;
  _count?: { properties: number };
};

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    icon: "Building2",
    coverImage: "/images/hero-ventures.jpg",
    accentColor: "#C90000",
    sortOrder: 6,
  });

  const load = () => {
    setLoading(true);
    fetch("/api/categories?all=true")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setNotice("Category created.");
      setForm({
        name: "",
        description: "",
        icon: "Building2",
        coverImage: "/images/hero-ventures.jpg",
        accentColor: "#C90000",
        sortOrder: items.length + 1,
      });
      load();
    } else {
      const d = await res.json();
      alert(d.error || "Failed to create category.");
    }
  };

  const toggleActive = async (item: CategoryItem) => {
    const res = await fetch(`/api/categories/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if (res.ok) load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else {
      const d = await res.json();
      alert(d.error || "Cannot delete category.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">Property Categories</h1>
        <p className="text-xs text-bsr-muted">
          Configure category labels, accent colors, cover images, and homepage ordering.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold">Category Name *</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Commercial Spaces"
            className="input-bsr"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Accent Color</label>
          <input
            type="color"
            value={form.accentColor}
            onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
            className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 p-1"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Sort Order</label>
          <input
            type="number"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
            className="input-bsr"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold">Description</label>
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-bsr"
          />
        </div>
        <div className="flex items-end gap-2">
          <FileUploadField
            folder="properties"
            label="Cover Image"
            onUploaded={(url) => setForm({ ...form, coverImage: url })}
          />
          <button type="submit" className="btn-bsr-red flex-1 py-2 text-xs">
            <Plus className="h-4 w-4" /> Add Category
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-bsr-green" />
          </div>
        ) : (
          <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
            <thead className="bg-slate-50 font-bold text-bsr-muted">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Properties</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-bold">{item.sortOrder}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-2 font-bold text-bsr-dark">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: item.accentColor }}
                      />
                      {item.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-bsr-muted">/{item.slug}</td>
                  <td className="px-4 py-3 font-semibold">{item._count?.properties ?? 0}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(item)}
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        item.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {item.isActive ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-bsr-red hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
