"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { humanizeEnum } from "@/lib/format";

type GalleryMedia = {
  id: string;
  title: string;
  category: string;
  mediaType: string;
  url: string;
  projectName: string | null;
  location: string | null;
  isPublished: boolean;
};

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "VENTURES",
    mediaType: "IMAGE",
    url: "",
    projectName: "",
    location: "",
  });

  const load = () => {
    setLoading(true);
    fetch("/api/gallery?all=true")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setNotice("Media item added to gallery.");
      setForm({ ...form, title: "", description: "", url: "" });
      load();
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Remove this gallery item?")) return;
    await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">Gallery Management</h1>
        <p className="text-xs text-bsr-muted">
          Upload project photographs and add video links organized by category.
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
          placeholder="Title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="input-bsr"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="input-bsr"
        >
          {["VENTURES", "APARTMENTS", "VILLAS", "FARMLANDS", "CONSTRUCTION", "EVENTS", "VIDEOS"].map(
            (c) => (
              <option key={c} value={c}>
                {humanizeEnum(c)}
              </option>
            )
          )}
        </select>
        <select
          value={form.mediaType}
          onChange={(e) => setForm({ ...form, mediaType: e.target.value })}
          className="input-bsr"
        >
          <option value="IMAGE">Photograph</option>
          <option value="VIDEO">Video URL (YouTube / MP4)</option>
        </select>
        <input
          placeholder="Project Name"
          value={form.projectName}
          onChange={(e) => setForm({ ...form, projectName: e.target.value })}
          className="input-bsr"
        />
        <input
          placeholder="Location"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
          className="input-bsr"
        />
        <div className="flex gap-2">
          <input
            required
            placeholder="Media URL *"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            className="input-bsr flex-1"
          />
          {form.mediaType === "IMAGE" && (
            <FileUploadField
              folder="gallery"
              label="Upload"
              onUploaded={(url) => setForm({ ...form, url })}
            />
          )}
        </div>
        <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
          <button type="submit" className="btn-bsr-red text-xs">
            <Plus className="h-4 w-4" /> Add to Gallery
          </button>
        </div>
      </form>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-bsr-green" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                <Image
                  src={item.mediaType === "IMAGE" ? item.url : "/images/hero-villa.jpg"}
                  alt={item.title}
                  fill
                  className="object-cover"
                />
                <span className="absolute left-2 top-2 rounded-full bg-bsr-green px-2 py-0.5 text-[10px] font-bold text-white">
                  {humanizeEnum(item.category)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-bsr-dark">{item.title}</p>
                  <p className="truncate text-[11px] text-bsr-muted">{item.location || item.mediaType}</p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="shrink-0 rounded-lg border border-slate-200 p-1.5 text-bsr-red hover:bg-red-50"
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
