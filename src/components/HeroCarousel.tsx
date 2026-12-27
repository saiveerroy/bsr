"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { BsrLogo } from "@/components/BsrLogo";
import { cn } from "@/lib/format";

const HERO_EASE = [0.22, 1, 0.36, 1] as const;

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
              "Building Dreams, Creating Communities, Developing Futures — Residential plots, villas, apartments, independent houses and farmlands in Rajahmundry, Andhra Pradesh.",
            badgeItems: ["Land Development", "Residential Layouts", "Quality Constructions"],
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
    }, 6800);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[index] || slides[0];
  const badges = Array.isArray(current.badgeItems)
    ? (current.badgeItems as string[]).slice(0, 3)
    : [];

  return (
    <section className="relative overflow-hidden bg-[#062E1C]">
      <div className="relative min-h-[500px] sm:min-h-[540px] lg:h-[600px]">
        {/* Background Image Crossfade + Subtle Ken Burns Zoom */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0.25, scale: 1.07 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.75, ease: "easeOut" }, scale: { duration: 7.2, ease: "easeOut" } }}
            className="absolute inset-0"
          >
            <Image
              src={current.imageUrl}
              alt={`${current.title} ${current.highlightText || ""}`}
              fill
              priority={index === 0}
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#08110D]/92 via-[#0A1812]/72 to-[#08110D]/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070E0B]/85 via-transparent to-[#070E0B]/30" />
          </motion.div>
        </AnimatePresence>

        {/* Persistent Top-Right BSR Brand Logo */}
        <div className="pointer-events-none absolute right-3 top-3 z-20 sm:right-6 sm:top-5 lg:right-8 lg:top-6">
          <BsrLogo
            variant="dark"
            size="sm"
            className="bg-white/95 shadow-lg ring-1 ring-white/60 backdrop-blur-md px-2 py-1 sm:px-3.5 sm:py-2 [&_img]:h-7 sm:[&_img]:h-10"
          />
        </div>

        {/* Staggered Editorial Text Reveal */}
        <div className="relative z-10 mx-auto flex min-h-[500px] max-w-7xl flex-col justify-center px-4 pb-16 pt-20 sm:min-h-[540px] sm:px-6 sm:pb-20 sm:pt-16 lg:h-full lg:min-h-0 lg:px-8 lg:pb-24 lg:pt-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={`copy-${current.id}`}
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.08 } },
                exit: { opacity: 0, y: -10, transition: { duration: 0.25 } },
              }}
              className="max-w-2xl"
            >
              <motion.span
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: HERO_EASE } },
                }}
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#F7C948]/45 bg-[#064B2B]/90 px-3.5 py-1 text-[11px] font-semibold leading-snug tracking-wider text-[#FEF3C7] shadow-sm backdrop-blur-md sm:text-xs"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#F7C948]" />
                BSR DEVELOPERS • RAJAHMUNDRY, ANDHRA PRADESH
              </motion.span>

              <motion.h1
                variants={{
                  hidden: { opacity: 0, y: 22 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.58, ease: HERO_EASE } },
                }}
                className="mt-4 font-display text-3xl font-bold leading-tight text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.55)] sm:text-5xl lg:text-[56px]"
              >
                {current.title}{" "}
                {current.highlightText ? (
                  <span className="relative inline-block">
                    <span className="bg-gradient-to-r from-[#FFE599] via-[#F7C948] to-[#F59E0B] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
                      {current.highlightText}
                    </span>
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.65, delay: 0.3, ease: HERO_EASE }}
                      className="mt-1 block h-1 w-full origin-left rounded-full bg-gradient-to-r from-[#C90000] via-[#FF7900] to-[#F7C948]"
                      aria-hidden="true"
                    />
                  </span>
                ) : null}
              </motion.h1>

              {current.subtitle ? (
                <motion.p
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: HERO_EASE } },
                  }}
                  className="mt-4 max-w-xl text-sm leading-relaxed text-[#F3F6F4] [text-shadow:0_1px_12px_rgba(0,0,0,0.55)] sm:text-base lg:text-lg"
                >
                  {current.subtitle}
                </motion.p>
              ) : null}

              {badges.length > 0 && (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 12 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: HERO_EASE } },
                  }}
                  className="mt-5 flex flex-wrap items-center gap-2.5 sm:text-sm"
                >
                  {badges.map((badge) => (
                    <span
                      key={badge}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-md"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#F7C948]" />
                      {badge}
                    </span>
                  ))}
                </motion.div>
              )}

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: HERO_EASE } },
                }}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                <Link
                  href={current.ctaLink || "/properties"}
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0D8A4B] to-[#066335] px-6 py-3 text-sm font-bold text-white shadow-emerald ring-1 ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0A743E] hover:to-[#044F2A] hover:shadow-xl active:scale-[0.98] sm:px-7 sm:py-3.5 sm:text-base"
                >
                  {current.ctaText || "Explore Properties"}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  href={current.secondaryCtaLink || "/contact"}
                  className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/95 px-6 py-3 text-sm font-semibold text-bsr-green shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-bsr-green-soft hover:text-bsr-green-deep active:scale-[0.98] sm:py-3.5 sm:text-base"
                >
                  {current.secondaryCtaText || "Contact Us"}
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Desktop Carousel Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="absolute left-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-bsr-green lg:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              aria-label="Next slide"
              className="absolute right-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-bsr-green lg:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Animated Carousel Indicators */}
        {slides.length > 1 && (
          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 lg:bottom-14">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`View slide ${idx + 1}`}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300",
                  idx === index
                    ? "w-9 bg-[#F7C948] ring-2 ring-white/90"
                    : "w-2.5 bg-white/75 hover:bg-white"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
