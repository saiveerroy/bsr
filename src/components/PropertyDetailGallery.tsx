"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Share2,
  X,
  Check,
  PlayCircle,
} from "lucide-react";
import { cn, extractYouTubeEmbedUrl } from "@/lib/format";

type GalleryImg = {
  id?: string;
  url: string;
  alt?: string | null;
  caption?: string | null;
};

export function PropertyDetailGallery({
  propertyId,
  title,
  slug,
  images,
  videoUrl,
  initialSaved = false,
}: {
  propertyId: string;
  title: string;
  slug: string;
  images: GalleryImg[];
  videoUrl?: string | null;
  initialSaved?: boolean;
}) {
  const router = useRouter();
  const safeImages =
    images.length > 0 ? images : [{ url: "/images/hero-villa.jpg", alt: title }];

  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [saved, setSaved] = useState(initialSaved);
  const [copied, setCopied] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const embedVideo = extractYouTubeEmbedUrl(videoUrl);

  const prev = () => setActiveIdx((i) => (i - 1 + safeImages.length) % safeImages.length);
  const next = () => setActiveIdx((i) => (i + 1) % safeImages.length);

  const handleTouchEnd = (endX: number) => {
    if (touchStartX === null) return;
    const diff = touchStartX - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) next();
      else prev();
    }
    setTouchStartX(null);
  };

  const handleSave = async () => {
    const res = await fetch("/api/customer/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId }),
    });
    if (res.status === 401) {
      router.push(`/login?next=/properties/${slug}`);
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setSaved(Boolean(data.saved));
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url: shareUrl }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(shareUrl).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Primary Swipeable Stage */}
      <div
        className="relative h-[300px] overflow-hidden rounded-2xl bg-slate-900 shadow-card sm:h-[440px]"
        onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => handleTouchEnd(e.changedTouches[0].clientX)}
      >
        <Image
          src={safeImages[activeIdx]?.url || safeImages[0].url}
          alt={safeImages[activeIdx]?.alt || title}
          fill
          priority
          className="object-cover"
        />

        {/* Top-Right Save / Share / Fullscreen Controls */}
        <div className="absolute right-3 top-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-xs font-bold shadow-md transition",
              saved ? "text-bsr-red" : "text-bsr-dark hover:text-bsr-red"
            )}
          >
            <Heart className={cn("h-4 w-4", saved && "fill-current")} />
            {saved ? "Saved" : "Save"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-xs font-bold text-bsr-dark shadow-md transition hover:text-bsr-green"
          >
            {copied ? <Check className="h-4 w-4 text-bsr-green" /> : <Share2 className="h-4 w-4" />}
            {copied ? "Copied" : "Share"}
          </button>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open full screen viewer"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition hover:bg-bsr-green"
          >
            <Expand className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Arrows */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-bsr-green"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-bsr-green"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        <div className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {activeIdx + 1} / {safeImages.length} Photos
        </div>
      </div>

      {/* Thumbnail Strip */}
      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={cn(
                "relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-20 sm:w-28",
                i === activeIdx
                  ? "border-bsr-green ring-2 ring-bsr-green/25"
                  : "border-transparent opacity-75 hover:opacity-100"
              )}
            >
              <Image src={img.url} alt={img.alt || title} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Optional Video Tour */}
      {embedVideo && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-bsr-green">
            <PlayCircle className="h-5 w-5 text-bsr-red" />
            Property Video Tour
          </h3>
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            <iframe
              src={embedVideo}
              title={`${title} Video Tour`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen gallery"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-bsr-green"
          >
            <X className="h-6 w-6" />
          </button>

          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-bsr-green"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={next}
                className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-bsr-green"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div className="relative h-[78vh] w-full max-w-5xl">
            <Image
              src={safeImages[activeIdx]?.url || safeImages[0].url}
              alt={safeImages[activeIdx]?.alt || title}
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
