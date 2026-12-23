import Link from "next/link";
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
    <footer className="no-print border-t border-emerald-950/20 bg-[#053B22] pb-20 text-emerald-50/90 md:pb-0">
      <ScrollReveal variant="fade-in" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <BsrLogo variant="dark" size="md" />
            <p className="mt-4 text-sm leading-relaxed text-emerald-100/85">
              {settings.footerContent.description}
            </p>
            <div className="mt-4 space-y-1.5 text-xs text-emerald-100/80">
              {settings.ownerName ? (
                <p className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 shrink-0 text-bsr-orange" />
                  <span>Owner: {settings.ownerName}</span>
                </p>
              ) : null}
              {settings.gstNumber ? (
                <p className="flex items-center gap-2">
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-bsr-orange" />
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
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bsr-orange" />
                <span>{settings.officeAddress}</span>
              </li>
              <li>
                <a
                  href={buildTelUrl(settings.phonePrimary)}
                  className="flex items-center gap-2.5 transition-colors hover:text-bsr-orange"
                >
                  <Phone className="h-4 w-4 shrink-0 text-bsr-orange" />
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
                  <MessageCircle className="h-4 w-4 shrink-0 text-bsr-orange" />
                  <span>WhatsApp: {settings.whatsappNumber}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 break-all transition-colors hover:text-bsr-orange"
                >
                  <Mail className="h-4 w-4 shrink-0 text-bsr-orange" />
                  <span>{settings.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Official Closing Brand Banner */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-center">
          <p className="font-display text-base font-bold tracking-wide text-white sm:text-lg">
            {settings.closingStatement}
          </p>
          <p className="mt-0.5 text-xs font-medium text-emerald-200/85">
            {settings.companyName.toUpperCase()} • {settings.businessLocation}
          </p>
        </div>
      </ScrollReveal>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#042E1B]">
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
