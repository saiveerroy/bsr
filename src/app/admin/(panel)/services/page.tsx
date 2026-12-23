"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { FileUploadField } from "@/components/admin/FileUploadField";

type ServiceItem = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string | null;
  icon: string;
  sortOrder: number;
  isActive: boolean;
};

export default function AdminServicesPage() {
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    title: "",
    shortDescription: "",
    fullDescription: "",
    imageUrl: "/images/project-clubhouse.jpg",
    icon: "Building2",
    sortOrder: 9,
  });

  const load = () => {
    setLoading(true);
    fetch("/api/services?all=true")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setNotice("Service added.");
      setForm({
        title: "",
        shortDescription: "",
        fullDescription: "",
        imageUrl: "/images/project-clubhouse.jpg",
        icon: "Building2",
        sortOrder: items.length + 1,
      });
      load();
    }
  };

  const toggleActive = async (svc: ServiceItem) => {
    await fetch(`/api/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !svc.isActive }),
    });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">Services Management</h1>
        <p className="text-xs text-bsr-muted">
          Add, enable, disable, or delete BSR Developers service offerings.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Service Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-bsr"
          />
          <div className="flex gap-2">
            <input
              placeholder="Image URL"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="input-bsr flex-1"
            />
            <FileUploadField
              folder="services"
              label="Upload"
              onUploaded={(url) => setForm({ ...form, imageUrl: url })}
            />
          </div>
        </div>
        <input
          required
          placeholder="Short Summary *"
          value={form.shortDescription}
          onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
          className="input-bsr"
        />
        <textarea
          rows={3}
          required
          placeholder="Full Service Description *"
          value={form.fullDescription}
          onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
          className="input-bsr"
        />
        <button type="submit" className="btn-bsr-red text-xs">
          <Plus className="h-4 w-4" /> Add Service
        </button>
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
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((svc) => (
                <tr key={svc.id}>
                  <td className="px-4 py-3 font-bold text-bsr-dark">{svc.title}</td>
                  <td className="px-4 py-3 text-bsr-muted max-w-md truncate">
                    {svc.shortDescription}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(svc)}
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        svc.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {svc.isActive ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => remove(svc.id)}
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
