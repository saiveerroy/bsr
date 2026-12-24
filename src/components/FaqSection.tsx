"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  ChevronDown,
  HelpCircle,
  MessageCircle,
  Phone,
} from "lucide-react";
import { ScrollReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import type { FaqItem } from "@/lib/site-data";
import { buildTelUrl, buildWhatsAppUrl, cn } from "@/lib/format";

export function FaqSection({
  faqs,
  phonePrimary,
  whatsappNumber,
  businessLocation,
}: {
  faqs: FaqItem[];
  phonePrimary: string;
  whatsappNumber: string;
  businessLocation: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!Array.isArray(faqs) || faqs.length === 0) {
    return null;
  }

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section
      id="faq"
      className="border-y border-bsr-border/70 bg-bsr-ivory py-16"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Luxury Emerald Support Card */}
          <ScrollReveal className="lg:col-span-4">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#04331D] via-[#064B2B] to-[#0A5A34] p-7 text-white shadow-emerald sm:p-8">
              <div
                className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#F7C948]/15 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F7C948]/35 bg-[#F7C948]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FEF3C7]">
                  <HelpCircle className="h-3.5 w-3.5 text-[#F7C948]" />
                  Help &amp; Guidance
                </span>

                <h2 className="mt-4 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                  Frequently Asked{" "}
                  <span className="text-[#F7C948]">Questions</span>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-emerald-100/85">
                  Clear answers about properties, site visits, pricing, and working
                  with BSR Developers in {businessLocation}.
                </p>

                <div className="mt-6 space-y-2.5 border-t border-white/15 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#F7C948]">
                    Still have a question?
                  </p>
                  <a
                    href={buildTelUrl(phonePrimary)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F9652] to-[#076E3B] px-4 py-2.5 text-sm font-bold text-white shadow-emerald transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0C7D44] hover:to-[#05582E]"
                  >
                    <Phone className="h-4 w-4" />
                    Call {phonePrimary}
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber,
                      "Hello BSR Developers, I have a question about your properties."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl bg-white/12 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-bsr-green"
                  >
                    <MessageCircle className="h-4 w-4 text-[#F7C948]" />
                    Ask on WhatsApp
                  </a>
                  <Link
                    href="/site-visit"
                    className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-emerald-100/90 transition-colors hover:text-[#F7C948]"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Schedule a Guided Site Visit →
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Accessible Interactive Accordion */}
          <StaggerGrid className="space-y-3.5 lg:col-span-8" stagger={0.05}>
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <StaggerItem key={`${faq.question}-${idx}`}>
                  <div
                    className={cn(
                      "overflow-hidden rounded-2xl border bg-white transition-all duration-250",
                      isOpen
                        ? "border-bsr-green/50 shadow-card"
                        : "border-bsr-border shadow-sm hover:border-bsr-green/30"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${idx}`}
                      className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={cn(
                            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors",
                            isOpen
                              ? "bg-bsr-green text-white"
                              : "bg-bsr-green-soft text-bsr-green"
                          )}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div>
                          {faq.category ? (
                            <span className="mb-1 inline-block rounded-full bg-bsr-gold-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#92620E]">
                              {faq.category}
                            </span>
                          ) : null}
                          <h3 className="text-sm font-bold leading-snug text-bsr-dark sm:text-base">
                            {faq.question}
                          </h3>
                        </div>
                      </div>
                      <ChevronDown
                        className={cn(
                          "mt-1 h-5 w-5 shrink-0 text-bsr-green transition-transform duration-300",
                          isOpen && "rotate-180 text-bsr-red"
                        )}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${idx}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-bsr-border/60 px-5 pb-5 pt-3.5 pl-[62px] sm:px-6 sm:pl-[66px]">
                            <p className="text-sm leading-relaxed text-bsr-muted">
                              {faq.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </div>
    </section>
  );
}
