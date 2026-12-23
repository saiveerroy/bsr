import type { Metadata } from "next";
import {
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from "lucide-react";
import { getSiteSettings } from "@/lib/site-data";
import { EnquiryForm } from "@/components/EnquiryForm";
import { buildTelUrl, buildWhatsAppUrl, getSafeMapEmbedUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us — BSR Developers",
  description:
    "Contact BSR Developers for residential ventures, farmlands, construction enquiries, and guided site visits.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const mapEmbed = getSafeMapEmbedUrl(
    settings.googleMapsEmbedUrl,
    settings.officeAddress.includes("Configure") ? "Hyderabad, Telangana" : settings.officeAddress
  );

  const socials = [
    { label: "Facebook", href: settings.socialLinks.facebook, icon: Facebook },
    { label: "Instagram", href: settings.socialLinks.instagram, icon: Instagram },
    { label: "YouTube", href: settings.socialLinks.youtube, icon: Youtube },
    { label: "LinkedIn", href: settings.socialLinks.linkedin, icon: Linkedin },
  ].filter((s) => Boolean(s.href));

  return (
    <div className="bg-bsr-bg pb-16">
      <section className="bg-bsr-green py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
            We Are Here to Help
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Contact Us</h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
            Reach the {settings.companyName} office by phone, WhatsApp, email, or submit your
            message below.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="text-xl font-bold text-bsr-green">{settings.companyName}</h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-bsr-red">
                {settings.categoriesSubtitle}
              </p>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-bsr-muted">Office Address</p>
                    <p className="mt-0.5 font-medium text-bsr-dark">{settings.officeAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-bsr-red">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-bsr-muted">Phone Numbers</p>
                    <a
                      href={buildTelUrl(settings.phonePrimary)}
                      className="mt-0.5 block font-bold text-bsr-dark hover:text-bsr-red"
                    >
                      {settings.phonePrimary}
                    </a>
                    {settings.phoneSecondary && (
                      <a
                        href={buildTelUrl(settings.phoneSecondary)}
                        className="block font-medium text-bsr-dark hover:text-bsr-red"
                      >
                        {settings.phoneSecondary}
                      </a>
                    )}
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
                  <div>
                    <p className="text-xs font-semibold text-bsr-muted">Email Address</p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-0.5 block font-bold text-bsr-dark hover:text-bsr-green"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-bsr-dark">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-bsr-muted">Business Hours</p>
                    <p className="mt-0.5 font-medium text-bsr-dark">{settings.businessHours}</p>
                  </div>
                </div>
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
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green transition hover:bg-bsr-green hover:text-white"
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
                  title="BSR Developers Office Location"
                  loading="lazy"
                  className="h-64 w-full"
                />
              </div>
            )}
          </div>

          {/* Contact Enquiry Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-bold text-bsr-green">Send Us a Message</h2>
            <p className="mb-5 mt-1 text-sm text-bsr-muted">
              Fill out the form and our team will respond promptly with requested details.
            </p>
            <EnquiryForm source="CONTACT_PAGE" />
          </div>
        </div>
      </section>
    </div>
  );
}
