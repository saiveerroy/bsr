"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  Images,
  MapPin,
  Maximize2,
  Tag,
} from "lucide-react";
import { cn, humanizeEnum, resolvePropertyPricing, statusBadgeStyle } from "@/lib/format";

export type PropertyCardItem = {
  id: string;
  title: string;
  slug: string;
  location: string;
  price: number;
  originalPrice?: number | null;
  discountedPrice?: number | null;
  pricingMode?: string | null;
  isNegotiable?: boolean;
  priceOnRequest?: boolean;
  specialOfferLabel?: string | null;
  priceUnit: string;
  area: number;
  areaUnit: string;
  facing?: string | null;
  bedrooms?: number | null;
  availableUnits?: number | null;
  status: string;
  isFeatured?: boolean;
  category: { id: string; name: string; slug: string; accentColor?: string };
  images: Array<{ id?: string; url: string; alt?: string | null; isPrimary?: boolean }>;
};

export function PropertyCard({
  property,
  initialSaved = false,
  layout = "grid",
}: {
  property: PropertyCardItem;
  initialSaved?: boolean;
  layout?: "grid" | "list";
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [saving, setSaving] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);

  const orderedImages = [...(property.images || [])].sort(
    (a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary))
  );
  const cardImages =
    orderedImages.length > 0
      ? orderedImages
      : [{ url: "/images/hero-villa.jpg", alt: property.title }];
  const currentImg = cardImages[imgIdx % cardImages.length] || cardImages[0];
  const hasMultipleImages = cardImages.length > 1;

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((prev) => (prev - 1 + cardImages.length) % cardImages.length);
  };

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((prev) => (prev + 1) % cardImages.length);
  };

  const pricing = resolvePropertyPricing(property);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/customer/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId: property.id }),
      });
      if (res.status === 401) {
        router.push(`/login?next=/properties/${property.slug}`);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setSaved(Boolean(data.saved));
      }
    } finally {
      setSaving(false);
    }
  };

  if (layout === "list") {
    return (
      <article className="group flex flex-col overflow-hidden rounded-2xl border border-bsr-border bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-bsr-green/35 hover:shadow-card-hover sm:flex-row">
        <Link
          href={`/properties/${property.slug}`}
          className="relative h-56 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-auto sm:w-72"
        >
          <Image
            src={currentImg.url}
            alt={currentImg.alt || property.title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          {hasMultipleImages && (
            <>
              <button
                type="button"
                onClick={prevImage}
                aria-label="Previous property photo"
                className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white opacity-90 backdrop-blur-sm transition hover:bg-bsr-green sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Next property photo"
                className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white opacity-90 backdrop-blur-sm transition hover:bg-bsr-green sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                <Images className="h-3 w-3" />
                {imgIdx + 1}/{cardImages.length}
              </span>
            </>
          )}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-bsr-green px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              {property.category.name}
            </span>
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm",
                statusBadgeStyle(property.status)
              )}
            >
              {humanizeEnum(property.status)}
            </span>
            {pricing.offerBadge ? (
              <span className="rounded-full bg-bsr-orange px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                {pricing.offerBadge}
              </span>
            ) : null}
          </div>
        </Link>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <Link
                  href={`/properties/${property.slug}`}
                  className="line-clamp-1 text-lg font-bold text-bsr-dark transition-colors group-hover:text-bsr-green"
                >
                  {property.title}
                </Link>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-bsr-muted">
                  <MapPin className="h-4 w-4 shrink-0 text-bsr-red" />
                  <span className="line-clamp-1">{property.location}</span>
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={handleToggleSave}
                aria-label={saved ? "Remove from saved properties" : "Save property"}
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                  saved
                    ? "border-bsr-red bg-red-50 text-bsr-red"
                    : "border-slate-200 text-slate-400 hover:border-bsr-red hover:text-bsr-red"
                )}
              >
                <Heart className={cn("h-4 w-4", saved && "fill-current")} />
              </motion.button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium text-bsr-dark">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-bsr-bg px-2.5 py-1.5">
                <Maximize2 className="h-3.5 w-3.5 text-bsr-green" />
                {property.area.toLocaleString("en-IN")} {property.areaUnit}
              </span>
              {property.bedrooms ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-bsr-bg px-2.5 py-1.5">
                  <BedDouble className="h-3.5 w-3.5 text-bsr-green" />
                  {property.bedrooms} BHK
                </span>
              ) : null}
              {property.facing ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-bsr-bg px-2.5 py-1.5">
                  <Compass className="h-3.5 w-3.5 text-bsr-green" />
                  {property.facing} Facing
                </span>
              ) : null}
              {property.availableUnits !== null && property.availableUnits !== undefined ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-bsr-green-soft px-2.5 py-1.5 text-bsr-green">
                  <Tag className="h-3.5 w-3.5" />
                  {property.availableUnits} Units Available
                </span>
              ) : null}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-bsr-muted">
                {pricing.label}
              </p>
              <div className="flex flex-wrap items-baseline gap-2">
                <p className="text-xl font-extrabold text-bsr-red">
                  {pricing.displayPrice}
                </p>
                {pricing.originalDisplay ? (
                  <span className="text-xs font-medium text-slate-400 line-through">
                    {pricing.originalDisplay}
                  </span>
                ) : null}
                {pricing.discountPercent ? (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {pricing.discountPercent}% OFF
                  </span>
                ) : null}
              </div>
            </div>
            <Link
              href={`/properties/${property.slug}`}
              className="btn-bsr-green group/btn px-4 py-2 text-xs sm:text-sm"
            >
              View Details
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-bsr-border bg-white shadow-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-bsr-green/35 hover:shadow-card-hover">
      {/* Property Image */}
      <Link
        href={`/properties/${property.slug}`}
        className="relative block h-52 overflow-hidden bg-slate-100"
      >
        <Image
          src={currentImg.url}
          alt={currentImg.alt || property.title}
          fill
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {hasMultipleImages && (
          <>
            <button
              type="button"
              onClick={prevImage}
              aria-label="Previous property photo"
              className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white opacity-90 backdrop-blur-sm transition hover:bg-bsr-green sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              aria-label="Next property photo"
              className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white opacity-90 backdrop-blur-sm transition hover:bg-bsr-green sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-14 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1">
              {cardImages.slice(0, 6).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View photo ${idx + 1}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setImgIdx(idx);
                  }}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    idx === imgIdx ? "w-4 bg-white" : "w-1.5 bg-white/60 hover:bg-white"
                  )}
                />
              ))}
            </div>
            <span className="absolute right-3 top-14 z-10 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
              <Images className="h-3 w-3" />
              {imgIdx + 1}/{cardImages.length}
            </span>
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent transition-opacity duration-300 group-hover:from-black/65" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-bsr-green/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            {property.category.name}
          </span>
          {property.isFeatured ? (
            <span className="rounded-full bg-gradient-to-r from-[#D97706] to-[#B45309] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              Featured
            </span>
          ) : null}
          {pricing.offerBadge ? (
            <span className="rounded-full bg-bsr-red px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              {pricing.offerBadge}
            </span>
          ) : null}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.82 }}
          onClick={handleToggleSave}
          aria-label={saved ? "Remove from saved properties" : "Save property"}
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors",
            saved ? "text-bsr-red" : "text-slate-500 hover:text-bsr-red"
          )}
        >
          <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        </motion.button>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm",
              statusBadgeStyle(property.status)
            )}
          >
            {humanizeEnum(property.status)}
          </span>
          <div className="flex flex-col items-end rounded-lg bg-white/95 px-2.5 py-1 text-right shadow-sm backdrop-blur-sm">
            {pricing.originalDisplay ? (
              <span className="text-[10px] font-medium leading-none text-slate-400 line-through">
                {pricing.originalDisplay}
              </span>
            ) : null}
            <span className="flex items-center gap-1 text-xs font-extrabold leading-tight text-bsr-red">
              {pricing.displayPrice}
              {pricing.discountPercent ? (
                <span className="rounded bg-emerald-100 px-1 py-0.5 text-[9px] font-bold text-emerald-700">
                  -{pricing.discountPercent}%
                </span>
              ) : null}
            </span>
          </div>
        </div>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <Link
          href={`/properties/${property.slug}`}
          className="line-clamp-2 text-base font-bold leading-snug text-bsr-dark transition-colors group-hover:text-bsr-green"
        >
          {property.title}
        </Link>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-bsr-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-bsr-red" />
          <span className="line-clamp-1">{property.location}</span>
        </p>

        {/* Key Metrics */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-bsr-border/70 bg-bsr-ivory p-2.5 text-xs">
          <div>
            <span className="block text-[10px] font-medium uppercase text-bsr-muted">
              Area
            </span>
            <span className="font-bold text-bsr-dark">
              {property.area.toLocaleString("en-IN")} {property.areaUnit}
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-medium uppercase text-bsr-muted">
              Availability
            </span>
            <span className="font-bold text-bsr-green">
              {property.status === "SOLD"
                ? "Sold Out"
                : property.availableUnits
                  ? `${property.availableUnits} Units`
                  : "Available"}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-xs font-medium text-bsr-muted">
            {pricing.isNegotiable
              ? "Negotiable"
              : property.facing
                ? `${property.facing} Facing`
                : property.category.name}
          </span>
          <Link
            href={`/properties/${property.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-bsr-green-soft px-3.5 py-1.5 text-xs font-bold text-bsr-green transition-all duration-200 hover:bg-bsr-green hover:text-white active:scale-95"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
