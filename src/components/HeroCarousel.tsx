"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/format";

export type HeroBannerItem = {
  id: string;
  title: string;
  highlightText: string | null;
  subtitle: string | null;
  badgeItems: unknown;
  ctaText: string | null;
  ctaLink: string | null;
  secondaryCtaText: string | null;
  secondaryCtaLink: string | null;
  imageUrl: string;
};

export function HeroCarousel({ banners }: { banners: HeroBannerItem[] }) {
  const slides =
    banners.length > 0
      ? banners
      : [
          {
            id: "default-hero",
            title: "Keys to Your",
            highlightText: "Dream Home",
            subtitle:
              "Discover premium properties, residential ventures, beautiful farmlands and quality construction solutions with BSR Developers.",
            badgeItems: ["Residential Ventures", "Managed Farmlands", "Quality Constructions"],
            ctaText: "Explore Properties",
            ctaLink: "/properties",
            secondaryCtaText: "Contact Us",
            secondaryCtaLink: "/contact",
            imageUrl: "/images/hero-villa.jpg",
          },
        ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[index] || slides[0];
  const badges = Array.isArray(current.badgeItems)
    ? (current.badgeItems as string[]).slice(0, 3)
    : [];

  return (
    <section className="relative overflow-hidden bg-[#062E1C]">
      <div className="relative h-[440px] sm:h-[490px] lg:h-[560px]">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              idx === index ? "opacity-100" : "pointer-events-none opacity-0"
            )}
          >
            <Image
              src={slide.imageUrl}
              alt={`${slide.title} ${slide.highlightText || ""}`}
              fill
              priority={idx === 0}
              className="object-cover object-center"
            />
            {/* Refined dark editorial overlay on left for crisp text legibility */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#071F14]/90 via-[#071F14]/55 to-[#071F14]/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071F14]/70 via-transparent to-transparent" />
          </div>
        ))}

        {/* Hero Copy & CTAs */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pb-12 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-emerald-100 backdrop-blur-sm">
              BSR DEVELOPERS • VENTURES • FARMLANDS • CONSTRUCTIONS
            </span>

            <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-white drop-shadow-sm sm:text-5xl lg:text-[54px]">
              {current.title}{" "}
              {current.highlightText ? (
                <span className="relative inline-block text-[#FDE047]">
                  {current.highlightText}
                  <span
                    className="mt-1 block h-1 w-full rounded-full bg-bsr-red"
                    aria-hidden="true"
                  />
                </span>
              ) : null}
            </h1>

            {current.subtitle ? (
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base lg:text-lg">
                {current.subtitle}
              </p>
            ) : null}

            {/* Factual Brand Highlights (No unverified return claims) */}
            {badges.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/95 sm:text-sm">
                {badges.map((badge) => (
                  <span key={badge} className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-bsr-orange" />
                    {badge}
                  </span>
                ))}
              </div>
            )}

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={current.ctaLink || "/properties"}
                className="inline-flex items-center gap-2 rounded-full bg-bsr-red px-6 py-3 text-sm font-bold text-white shadow-lg ring-2 ring-white/25 transition hover:bg-bsr-red-dark sm:px-7 sm:py-3.5 sm:text-base"
              >
                {current.ctaText || "Explore Properties"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={current.secondaryCtaLink || "/contact"}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white hover:text-bsr-green sm:py-3.5 sm:text-base"
              >
                {current.secondaryCtaText || "Contact Us"}
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop Carousel Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="absolute left-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-bsr-red lg:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              aria-label="Next slide"
              className="absolute right-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-bsr-red lg:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Bottom Center Carousel Indicators (Matching Reference 3) */}
        {slides.length > 1 && (
          <div className="absolute bottom-12 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 sm:bottom-14">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`View slide ${idx + 1}`}
                className={cn(
                  "h-3 rounded-full transition-all",
                  idx === index
                    ? "w-7 bg-bsr-red ring-2 ring-white"
                    : "w-3 bg-white/80 hover:bg-white"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
