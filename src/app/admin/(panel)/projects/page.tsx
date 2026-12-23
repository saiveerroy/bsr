"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Edit, Loader2, Plus, Trash2, X } from "lucide-react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { humanizeEnum, statusBadgeStyle } from "@/lib/format";

type ProjectItem = {
  id: string;
  name: string;
  slug: string;
  category: string;
  location: string;
  description: string;
  status: string;
  progressPercentage: number;
  bannerImage: string | null;
  brochureUrl: string | null;
  amenities: string[] | null;
  startDate: string | null;
  expectedCompletionDate: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  isArchived: boolean;
};

const EMPTY_FORM = {
  id: "",
  name: "",
  category: "Residential Venture",
  location: "",
  description: "",
  status: "ONGOING",
  progressPercentage: 25,
  startDate: "",
  expectedCompletionDate: "",
  bannerImage: "/images/project-clubhouse.jpg",
  brochureUrl: "",
  amenitiesText: "Blacktop Avenue Roads, 24/7 Security, Landscaped Park",
  isFeatured: true,
  isPublished: true,
};

export default function AdminProjectsPage() {
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const load = () => {
    setLoading(true);
    fetch("/api/projects?admin=true")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (p: ProjectItem) => {
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      location: p.location,
      description: p.description,
      status: p.status,
      progressPercentage: p.progressPercentage,
      startDate: p.startDate ? p.startDate.slice(0, 10) : "",
      expectedCompletionDate: p.expectedCompletionDate ? p.expectedCompletionDate.slice(0, 10) : "",
      bannerImage: p.bannerImage || "/images/project-clubhouse.jpg",
      brochureUrl: p.brochureUrl || "",
      amenitiesText: Array.isArray(p.amenities) ? p.amenities.join(", ") : "",
      isFeatured: p.isFeatured,
      isPublished: p.isPublished,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        location: form.location,
        description: form.description,
        status: form.status,
        progressPercentage: Number(form.progressPercentage),
        startDate: form.startDate || null,
        expectedCompletionDate: form.expectedCompletionDate || null,
        bannerImage: form.bannerImage,
        brochureUrl: form.brochureUrl || null,
        amenities: form.amenitiesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        galleryImages: form.bannerImage ? [form.bannerImage] : [],
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
      };

      const url = form.id ? `/api/projects/${form.id}` : "/api/projects";
      const method = form.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setShowModal(false);
        setNotice(form.id ? "Project updated." : "Project created.");
        load();
      } else {
        const d = await res.json();
        alert(d.error || "Could not save project.");
      }
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (id: string, status: string) => {
    await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _quickAction: true, status }),
    });
    load();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete project "${name}"?`)) return;
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-bsr-green">Project Management</h1>
          <p className="text-xs text-bsr-muted">
            Create and track Upcoming, Ongoing, Completed, and On Hold BSR projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_FORM);
            setShowModal(true);
          }}
          className="btn-bsr-red text-xs"
        >
          <Plus className="h-4 w-4" /> Create Project
        </button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-bsr-green" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="relative h-40 bg-slate-100">
                <Image
                  src={p.bannerImage || "/images/project-clubhouse.jpg"}
                  alt={p.name}
                  fill
                  className="object-cover"
                />
                <span
                  className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeStyle(
                    p.status
                  )}`}
                >
                  {humanizeEnum(p.status)}
                </span>
              </div>
              <div className="p-4">
                <p className="text-[11px] font-bold uppercase text-bsr-orange">{p.category}</p>
                <h3 className="mt-0.5 font-bold text-bsr-dark">{p.name}</h3>
                <p className="text-xs text-bsr-muted">{p.location}</p>

                <div className="mt-3">
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span>Progress</span>
                    <span className="text-bsr-green">{p.progressPercentage}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-bsr-green"
                      style={{ width: `${p.progressPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <select
                    value={p.status}
                    onChange={(e) => quickStatus(p.id, e.target.value)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold"
                  >
                    <option value="UPCOMING">Upcoming</option>
                    <option value="ONGOING">Ongoing</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ON_HOLD">On Hold</option>
                  </select>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="rounded-lg border border-slate-200 p-1.5 text-bsr-dark hover:border-bsr-green"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      className="rounded-lg border border-slate-200 p-1.5 text-bsr-red hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-bsr-green">
                {form.id ? "Edit Project" : "Create New Project"}
              </h2>
              <button type="button" onClick={() => setShowModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Project Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-bsr"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Category *</label>
                  <input
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Residential Venture / Villas / Farmlands"
                    className="input-bsr"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Location *</label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="input-bsr"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="input-bsr"
                  >
                    <option value="UPCOMING">Upcoming</option>
                    <option value="ONGOING">Ongoing</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ON_HOLD">On Hold</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="input-bsr"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Expected Completion</label>
                  <input
                    type="date"
                    value={form.expectedCompletionDate}
                    onChange={(e) => setForm({ ...form, expectedCompletionDate: e.target.value })}
                    className="input-bsr"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Progress Percentage: {form.progressPercentage}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={form.progressPercentage}
                  onChange={(e) =>
                    setForm({ ...form, progressPercentage: Number(e.target.value) })
                  }
                  className="w-full accent-bsr-green"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-bsr"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Amenities (comma-separated)
                </label>
                <input
                  value={form.amenitiesText}
                  onChange={(e) => setForm({ ...form, amenitiesText: e.target.value })}
                  className="input-bsr"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Banner Image</label>
                  <div className="flex gap-2">
                    <input
                      value={form.bannerImage}
                      onChange={(e) => setForm({ ...form, bannerImage: e.target.value })}
                      className="input-bsr flex-1"
                    />
                    <FileUploadField
                      folder="projects"
                      label="Upload"
                      onUploaded={(url) => setForm({ ...form, bannerImage: url })}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Brochure PDF</label>
                  <div className="flex gap-2">
                    <input
                      value={form.brochureUrl}
                      onChange={(e) => setForm({ ...form, brochureUrl: e.target.value })}
                      className="input-bsr flex-1"
                    />
                    <FileUploadField
                      folder="documents"
                      allowDocuments
                      label="Upload PDF"
                      onUploaded={(url) => setForm({ ...form, brochureUrl: url })}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-bsr-outline text-xs"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-bsr-green text-xs">
                  {saving ? "Saving..." : "Save Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
