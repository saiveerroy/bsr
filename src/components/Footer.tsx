import Link from "next/link";
import Image from "next/image";
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
  Shield,
  User,
  BadgeCheck,
} from "lucide-react";
import { BsrLogo } from "@/components/BsrLogo";
import { ScrollReveal } from "@/components/MotionPrimitives";
import type { SiteSettingsData } from "@/lib/site-data";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/format";

export function Footer({ settings }: { settings: SiteSettingsData }) {
  const socials = [
    { label: "Facebook", href: settings.socialLinks.facebook, icon: Facebook },
    { label: "Instagram", href: settings.socialLinks.instagram, icon: Instagram },
    { label: "YouTube", href: settings.socialLinks.youtube, icon: Youtube },
    { label: "LinkedIn", href: settings.socialLinks.linkedin, icon: Linkedin },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="no-print border-t border-bsr-border bg-gradient-to-b from-[#064B2B] via-[#04361F] to-[#032414] pb-20 text-emerald-50/90 md:pb-0">
      {/* Founder Spotlight Band */}
      <div className="border-b border-bsr-border/80 bg-bsr-ivory text-bsr-dark">
        <ScrollReveal
          variant="fade-up"
          className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 text-center sm:px-6 md:flex-row md:text-left lg:px-8"
        >
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-2 border-bsr-gold/55 bg-bsr-green-deep shadow-lg ring-4 ring-white sm:h-32 sm:w-32">
              <Image
                src={settings.founderImageUrl || "/images/founder-portrait.jpg"}
                alt={`${settings.ownerName} — Founder, ${settings.companyName}`}
                fill
                className="object-cover object-top"
              />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-bsr-gold-soft px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#92620E]">
                <BadgeCheck className="h-3.5 w-3.5 text-bsr-gold" />
                Founder &amp; Proprietor
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-bsr-green sm:text-3xl">
                {settings.ownerName}
              </h2>
              <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-bsr-muted">
                {settings.companyName} • {settings.businessLocation}
              </p>
              <p className="mt-2 max-w-xl text-sm italic text-bsr-dark/85">
                &ldquo;{settings.closingStatement}&rdquo;
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={buildTelUrl(settings.phonePrimary)}
              className="btn-bsr-green px-5 py-2.5 text-xs sm:text-sm"
            >
              <Phone className="h-4 w-4" />
              Call {settings.phonePrimary}
            </a>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                "Hello BSR Developers, I would like to connect regarding your properties."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-bsr-outline px-5 py-2.5 text-xs sm:text-sm"
            >
              <MessageCircle className="h-4 w-4 text-bsr-green" />
              WhatsApp
            </a>
          </div>
        </ScrollReveal>
      </div>

      <ScrollReveal variant="fade-in" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <BsrLogo variant="dark" size="md" className="w-full max-w-[240px]" />
            <p className="mt-4 text-sm leading-relaxed text-emerald-100/85">
              {settings.footerContent.description}
            </p>
            <div className="mt-4 space-y-1.5 text-xs text-emerald-100/80">
              {settings.ownerName ? (
                <p className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 shrink-0 text-[#F7C948]" />
                  <span>Owner: {settings.ownerName}</span>
                </p>
              ) : null}
              {settings.gstNumber ? (
                <p className="flex items-center gap-2">
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#F7C948]" />
                  <span>GST: {settings.gstNumber}</span>
                </p>
              ) : null}
            </div>
            {socials.length > 0 ? (
              <div className="mt-5 flex items-center gap-2.5">
                {socials.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-bsr-orange"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "Home", href: "/" },
                { label: "All Properties", href: "/properties" },
                { label: "Our Projects", href: "/projects" },
                { label: "About Us", href: "/about" },
                { label: "Our Services", href: "/services" },
                { label: "Gallery", href: "/gallery" },
                { label: "Schedule Site Visit", href: "/site-visit" },
                { label: "Enquire Now", href: "/enquiry" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block text-emerald-100/80 transition-all duration-150 hover:translate-x-1 hover:text-bsr-orange"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Property Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Property Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "Residential Plots", href: "/plots" },
                { label: "Modern Flats", href: "/flats" },
                { label: "Independent Houses", href: "/houses" },
                { label: "Luxury Villas", href: "/villas" },
                { label: "Managed Farmlands", href: "/farmlands" },
                { label: "Customer Account", href: "/account" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block text-emerald-100/80 transition-all duration-150 hover:translate-x-1 hover:text-bsr-orange"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Verified Contact Information */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-emerald-100/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F7C948]" />
                <span>{settings.officeAddress}</span>
              </li>
              <li>
                <a
                  href={buildTelUrl(settings.phonePrimary)}
                  className="flex items-center gap-2.5 transition-colors hover:text-bsr-orange"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#F7C948]" />
                  <span>{settings.phonePrimary}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    "Hello BSR Developers, I would like information about your properties."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-bsr-orange"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#F7C948]" />
                  <span>WhatsApp: {settings.whatsappNumber}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 break-all transition-colors hover:text-bsr-orange"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#F7C948]" />
                  <span>{settings.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Official Closing Brand Banner */}
        <div className="mt-10 rounded-2xl border border-[#F7C948]/30 bg-white/[0.06] px-6 py-4 text-center backdrop-blur-sm">
          <p className="font-display text-base font-bold tracking-wide text-white sm:text-lg">
            {settings.closingStatement}
          </p>
          <p className="mt-0.5 text-xs font-medium text-[#FEF3C7]/90">
            {settings.companyName.toUpperCase()} • {settings.businessLocation}
          </p>
        </div>
      </ScrollReveal>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#021A0E]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-emerald-100/75 sm:flex-row sm:px-6 lg:px-8">
          <p>{settings.footerContent.copyrightText}</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy-policy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 text-emerald-200/70 transition-colors hover:text-white"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
