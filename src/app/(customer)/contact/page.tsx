import type { Metadata } from "next";
import {
  BadgeCheck,
  Building2,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
  Youtube,
} from "lucide-react";
import { getSiteSettings } from "@/lib/site-data";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ScrollReveal } from "@/components/MotionPrimitives";
import { buildTelUrl, buildWhatsAppUrl, getSafeMapEmbedUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us — BSR Developers | Rajahmundry, Andhra Pradesh",
  description:
    "Contact BSR Developers (Owner: Basheer Baig) in Rajahmundry, Andhra Pradesh. Call or WhatsApp 9581789666 or email basheerbaig666@gmail.com.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const mapEmbed = getSafeMapEmbedUrl(settings.googleMapsEmbedUrl, settings.officeAddress);

  const socials = [
    { label: "Facebook", href: settings.socialLinks.facebook, icon: Facebook },
    { label: "Instagram", href: settings.socialLinks.instagram, icon: Instagram },
    { label: "YouTube", href: settings.socialLinks.youtube, icon: Youtube },
    { label: "LinkedIn", href: settings.socialLinks.linkedin, icon: Linkedin },
  ].filter((s) => Boolean(s.href));

  return (
    <div className="bg-bsr-bg pb-16">
      <section className="bg-bsr-green py-12 text-white sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
              {settings.companyName.toUpperCase()} • {settings.businessLocation}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold sm:text-4xl">
              {settings.closingStatement}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
              Reach {settings.companyName} directly by phone, WhatsApp, email, or submit an enquiry
              below for residential layouts, flats, independent houses, villas, and farmlands.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={buildTelUrl(settings.phonePrimary)} className="btn-bsr-red text-xs sm:text-sm">
                <Phone className="h-4 w-4" /> Call {settings.phonePrimary}
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  "Hello BSR Developers, I would like to enquire about your properties."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 active:scale-[0.98] sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp Now
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-bsr-green sm:text-sm"
              >
                <Mail className="h-4 w-4" /> Email Us
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Verified Business Information Card */}
          <ScrollReveal className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="text-xl font-bold uppercase tracking-wide text-bsr-green">
                {settings.companyName}
              </h2>
              <p className="mt-1 font-display text-sm italic text-bsr-red">
                {settings.closingStatement}
              </p>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green">
                    <User className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-bsr-muted">Owner Name</p>
                    <p className="mt-0.5 font-bold text-bsr-dark">{settings.ownerName}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-bsr-dark">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-bsr-muted">Business Category</p>
                    <p className="mt-0.5 font-semibold text-bsr-dark">
                      {settings.businessCategory}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-bsr-red">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-bsr-muted">Phone Number</p>
                    <a
                      href={buildTelUrl(settings.phonePrimary)}
                      className="mt-0.5 block font-bold text-bsr-dark transition-colors hover:text-bsr-red"
                    >
                      {settings.phonePrimary}
                    </a>
                    {settings.phoneSecondary ? (
                      <a
                        href={buildTelUrl(settings.phoneSecondary)}
                        className="block font-medium text-bsr-dark hover:text-bsr-red"
                      >
                        {settings.phoneSecondary}
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-bsr-muted">WhatsApp Support</p>
                    <a
                      href={buildWhatsAppUrl(
                        settings.whatsappNumber,
                        "Hello BSR Developers, I am contacting you via your website."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 block font-bold text-emerald-700 hover:underline"
                    >
                      {settings.whatsappNumber}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-bsr-orange">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-bsr-muted">Email Address</p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-0.5 block break-all font-bold text-bsr-dark transition-colors hover:text-bsr-green"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-bsr-muted">Office Address</p>
                    <p className="mt-0.5 font-medium leading-relaxed text-bsr-dark">
                      {settings.officeAddress}
                    </p>
                  </div>
                </div>

                {settings.gstNumber ? (
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green">
                      <BadgeCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-bsr-muted">GST Number</p>
                      <p className="mt-0.5 font-mono text-xs font-bold tracking-wide text-bsr-dark">
                        {settings.gstNumber}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              {socials.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <p className="mb-3 text-xs font-bold uppercase text-bsr-muted">Follow Us</p>
                  <div className="flex gap-2.5">
                    {socials.map((s) => {
                      const Icon = s.icon;
                      return (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.label}
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green transition-all duration-200 hover:-translate-y-0.5 hover:bg-bsr-green hover:text-white"
                        >
                          <Icon className="h-4 w-4" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {mapEmbed && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <iframe
                  src={mapEmbed}
                  title="BSR Developers Rajahmundry Office Location"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full"
                />
              </div>
            )}
          </ScrollReveal>

          {/* Contact Enquiry Form */}
          <ScrollReveal delay={0.1} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-bold text-bsr-green">Send Us a Message</h2>
            <p className="mb-5 mt-1 text-sm text-bsr-muted">
              Fill out the form and our team in Rajahmundry will respond promptly with requested
              property details and site visit options.
            </p>
            <EnquiryForm source="CONTACT_PAGE" />
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
