"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, MapPin, PlayCircle, X } from "lucide-react";
import { extractYouTubeEmbedUrl, humanizeEnum } from "@/lib/format";

type GalleryMedia = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  mediaType: string;
  url: string;
  thumbnailUrl: string | null;
  projectName: string | null;
  location: string | null;
};

const CATEGORIES = [
  "ALL",
  "VENTURES",
  "APARTMENTS",
  "VILLAS",
  "FARMLANDS",
  "CONSTRUCTION",
  "EVENTS",
  "VIDEOS",
];

export function GalleryClient({ items }: { items: GalleryMedia[] }) {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const filtered =
    activeCategory === "ALL"
      ? items
      : activeCategory === "VIDEOS"
        ? items.filter((i) => i.mediaType === "VIDEO" || i.category === "VIDEOS")
        : items.filter((i) => i.category === activeCategory);

  const selected = selectedIndex !== null ? filtered[selectedIndex] ?? null : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      }
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIndex, filtered.length]);

  return (
    <div>
      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setActiveCategory(cat);
              setSelectedIndex(null);
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 active:scale-95 sm:text-sm ${
              activeCategory === cat
                ? "bg-bsr-green text-white shadow-sm"
                : "border border-slate-200 bg-white text-bsr-dark hover:border-bsr-green hover:text-bsr-green"
            }`}
          >
            {cat === "ALL" ? "All Media" : humanizeEnum(cat)}
          </button>
        ))}
      </div>

      {/* Animated Media Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-14 text-center text-sm text-bsr-muted">
          No media items uploaded in this category yet. Administrators can add photos and videos in
          Admin -&gt; Gallery.
        </div>
      ) : (
        <motion.div layout className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => (
              <motion.button
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-900">
                  <Image
                    src={
                      item.thumbnailUrl ||
                      (item.mediaType === "IMAGE" ? item.url : "/images/hero-villa.jpg")
                    }
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/20 transition-colors duration-300 group-hover:bg-black/35" />
                  <span className="absolute left-3 top-3 rounded-full bg-bsr-green/90 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {humanizeEnum(item.category)}
                  </span>
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-bsr-dark shadow transition-transform duration-200 group-hover:scale-110">
                    {item.mediaType === "VIDEO" ? (
                      <PlayCircle className="h-4 w-4 text-bsr-red" />
                    ) : (
                      <Expand className="h-4 w-4" />
                    )}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-bsr-dark transition-colors group-hover:text-bsr-green">
                    {item.title}
                  </h3>
                  {item.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-bsr-muted">
                      <MapPin className="h-3.5 w-3.5 text-bsr-red" />
                      {[item.projectName, item.location].filter(Boolean).join(" • ")}
                    </p>
                  )}
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Animated Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {selected && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
            onClick={() => setSelectedIndex(null)}
          >
            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIndex((selectedIndex - 1 + filtered.length) % filtered.length);
                  }}
                  className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition hover:bg-bsr-green sm:left-6"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIndex((selectedIndex + 1) % filtered.length);
                  }}
                  className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition hover:bg-bsr-green sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <motion.div
              key={selected.id}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-slate-950 text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close viewer"
                className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white transition hover:rotate-90 hover:bg-bsr-green"
              >
                <X className="h-5 w-5" />
              </button>

              {selected.mediaType === "VIDEO" ? (
                <div className="aspect-video w-full bg-black">
                  {extractYouTubeEmbedUrl(selected.url) ? (
                    <iframe
                      src={extractYouTubeEmbedUrl(selected.url)!}
                      title={selected.title}
                      allowFullScreen
                      className="h-full w-full"
                    />
                  ) : (
                    <video src={selected.url} controls className="h-full w-full" />
                  )}
                </div>
              ) : (
                <div className="relative h-[68vh] w-full bg-black">
                  <Image
                    src={selected.url}
                    alt={selected.title}
                    fill
                    className="object-contain"
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-3 border-t border-white/10 p-5">
                <div>
                  <span className="text-xs font-bold uppercase text-bsr-orange">
                    {humanizeEnum(selected.category)}
                  </span>
                  <h3 className="mt-1 text-lg font-bold">{selected.title}</h3>
                  {selected.description && (
                    <p className="mt-1 text-sm text-slate-300">{selected.description}</p>
                  )}
                </div>
                <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                  {selectedIndex + 1} / {filtered.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
