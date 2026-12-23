import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Eye,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Target,
  User,
} from "lucide-react";
import { getSiteSettings } from "@/lib/site-data";
import { DynamicIcon } from "@/components/DynamicIcon";
import { ScrollReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us — BSR Developers | Rajahmundry, Andhra Pradesh",
  description:
    "BSR Developers — Building Dreams, Creating Communities, Developing Futures. Real estate development company in Rajahmundry, Andhra Pradesh.",
};

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const about = settings.aboutContent;

  return (
    <div className="bg-bsr-bg">
      {/* Corporate Header */}
      <section className="relative overflow-hidden bg-bsr-green py-14 text-white sm:py-16">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/5"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal variant="fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-bsr-orange">
              {settings.companyName} • {settings.businessLocation}
            </span>
            <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-5xl">
              {about.introHeading}
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
              {about.introText}
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Company Overview + Vision & Mission */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <ScrollReveal variant="scale-in">
            <div className="relative h-80 overflow-hidden rounded-3xl shadow-card sm:h-96">
              <Image
                src="/images/project-clubhouse.jpg"
                alt="BSR Developers Residential Developments in Rajahmundry"
                fill
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={0.08}>
            <span className="text-xs font-bold uppercase tracking-wider text-bsr-red">
              {settings.categoriesSubtitle}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-bsr-green sm:text-3xl">
              {about.storyHeading}
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
              {about.storyText}
            </p>

            {/* Vision */}
            <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-card">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green">
                  <Eye className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-bsr-dark">Our Vision</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-bsr-muted">{about.vision}</p>
            </div>
          </ScrollReveal>
        </div>

        {/* Mission Bullets */}
        <ScrollReveal variant="fade-up" className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-bsr-red">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-bsr-green">Our Mission</h2>
              <p className="text-xs text-bsr-muted">Guiding every community and development we build</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {about.missionPoints.map((point) => (
              <div
                key={point}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-bsr-bg p-4 text-sm font-medium text-bsr-dark"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bsr-green" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* Our Core Business Activities (7 Official Activities) */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center">
            <div className="section-heading-wrap">
              <span className="section-heading-line" />
              <h2 className="text-2xl font-extrabold text-bsr-green sm:text-3xl">
                Our Core <span className="text-bsr-red">Business Activities</span>
              </h2>
              <span className="section-heading-line" />
            </div>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-bsr-muted">
              Comprehensive real estate solutions catering from affordable residential plots to
              premium villas and modern housing projects.
            </p>
          </ScrollReveal>

          <StaggerGrid className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {settings.coreActivities.map((act) => (
              <StaggerItem key={act.title}>
                <Link
                  href={act.href || "/properties"}
                  className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-bsr-bg p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-bsr-green/40 hover:bg-white hover:shadow-card-hover"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green transition-colors duration-200 group-hover:bg-bsr-green group-hover:text-white">
                    <DynamicIcon name={act.icon} className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-bsr-dark transition-colors group-hover:text-bsr-green">
                    {act.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-bsr-muted">
                    {act.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-bsr-red">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Why Choose BSR Developers */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center">
          <div className="section-heading-wrap">
            <span className="section-heading-line" />
            <h2 className="text-2xl font-extrabold text-bsr-green sm:text-3xl">
              Why Choose <span className="text-bsr-red">BSR Developers?</span>
            </h2>
            <span className="section-heading-line" />
          </div>
        </ScrollReveal>

        <StaggerGrid className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {settings.whyChooseUs.map((item) => (
            <StaggerItem key={item.title}>
              <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green">
                  <DynamicIcon name={item.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-bsr-dark">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-bsr-muted">
                  {item.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Leadership & Verified Business Registration */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <ScrollReveal variant="fade-up" className="lg:col-span-7">
              <h2 className="text-2xl font-extrabold text-bsr-green">Business Leadership</h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {about.managementTeam.map((member) => (
                  <div
                    key={member.name}
                    className="rounded-2xl border border-slate-200 bg-bsr-bg p-6 shadow-sm"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-bsr-green text-white">
                      <User className="h-6 w-6" />
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-bsr-dark">{member.name}</h3>
                    <p className="text-xs font-bold uppercase tracking-wide text-bsr-red">
                      {member.role}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-bsr-muted">{member.bio}</p>
                  </div>
                ))}
                <div className="rounded-2xl border border-slate-200 bg-bsr-bg p-6 shadow-sm">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-bsr-orange text-white">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-bsr-dark">
                    Verified Registration &amp; Office
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-xs text-bsr-dark">
                    <li className="flex items-center gap-2">
                      <BadgeCheck className="h-4 w-4 shrink-0 text-bsr-green" />
                      <span>
                        <strong>GST:</strong> {settings.gstNumber}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bsr-red" />
                      <span>{settings.officeAddress}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={0.08} className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between rounded-2xl border border-emerald-200 bg-bsr-green-soft p-6">
                <div>
                  <h2 className="text-xl font-extrabold text-bsr-green">
                    Direct Contact &amp; Transparency
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-bsr-dark">
                    {about.achievementsNote}
                  </p>
                  <div className="mt-4 space-y-2 text-xs font-semibold text-bsr-dark">
                    <a
                      href={buildTelUrl(settings.phonePrimary)}
                      className="flex items-center gap-2 hover:text-bsr-red"
                    >
                      <Phone className="h-4 w-4 text-bsr-red" />
                      {settings.phonePrimary}
                    </a>
                    <a
                      href={`mailto:${settings.email}`}
                      className="flex items-center gap-2 hover:text-bsr-green"
                    >
                      <Mail className="h-4 w-4 text-bsr-green" />
                      {settings.email}
                    </a>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/properties" className="btn-bsr-green text-xs">
                    Explore Properties
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      "Hello BSR Developers, I would like to learn more about your residential projects."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-bsr-red text-xs"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp Us
                  </a>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Official Brand Closing Statement */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <ScrollReveal variant="scale-in">
          <div className="rounded-3xl bg-bsr-green px-6 py-12 text-center text-white shadow-xl sm:px-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-bsr-orange">
              {settings.companyName.toUpperCase()}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold sm:text-4xl">
              {settings.closingStatement}
            </h2>
            <p className="mt-2 text-sm text-emerald-100/90">{settings.businessLocation}.</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link href="/enquiry" className="btn-bsr-red px-7 py-3">
                Submit an Enquiry
              </Link>
              <Link
                href="/site-visit"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white hover:text-bsr-green"
              >
                Book a Site Visit
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
