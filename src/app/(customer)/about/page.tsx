import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Building2,
  CheckCircle2,
  Compass,
  Eye,
  HardHat,
  MapPinned,
  Sprout,
  Target,
  Users,
} from "lucide-react";
import { getSiteSettings } from "@/lib/site-data";
import { DynamicIcon } from "@/components/DynamicIcon";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us — BSR Developers",
  description:
    "Learn about BSR Developers — our vision, mission, values, and core business pillars across Ventures, Farmlands, and Constructions.",
};

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const about = settings.aboutContent;

  return (
    <div className="bg-bsr-bg">
      {/* Corporate Header */}
      <section className="bg-bsr-green py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
            About {settings.companyName}
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold sm:text-5xl">
            {about.introHeading}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            {about.introText}
          </p>
        </div>
      </section>

      {/* Our Story + Visual */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div className="relative h-80 overflow-hidden rounded-3xl shadow-card sm:h-96">
            <Image
              src="/images/project-clubhouse.jpg"
              alt="BSR Developers Projects & Communities"
              fill
              className="object-cover"
            />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-bsr-red">
              {settings.categoriesSubtitle}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-bsr-green sm:text-3xl">
              {about.storyHeading}
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
              {about.storyText}
            </p>

            {/* Vision & Mission Cards */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green">
                  <Eye className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-bold text-bsr-dark">Our Vision</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-bsr-muted">{about.vision}</p>
              </div>
              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-bsr-red">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-bold text-bsr-dark">Our Mission</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-bsr-muted">{about.mission}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Business Pillars: Ventures | Farmlands | Constructions */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="section-heading-wrap">
              <span className="section-heading-line" />
              <h2 className="text-2xl font-extrabold text-bsr-green sm:text-3xl">
                Our Three <span className="text-bsr-red">Business Pillars</span>
              </h2>
              <span className="section-heading-line" />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                title: "Ventures",
                icon: MapPinned,
                color: "bg-bsr-red",
                img: "/images/hero-ventures.jpg",
                text: about.venturesText,
                href: "/plots",
              },
              {
                title: "Farmlands",
                icon: Sprout,
                color: "bg-bsr-green",
                img: "/images/hero-farmlands.jpg",
                text: about.farmlandsText,
                href: "/farmlands",
              },
              {
                title: "Constructions",
                icon: HardHat,
                color: "bg-bsr-orange",
                img: "/images/cat-houses.jpg",
                text: about.constructionsText,
                href: "/flats",
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card"
                >
                  <div className="relative h-48">
                    <Image src={pillar.img} alt={pillar.title} fill className="object-cover" />
                    <div
                      className={`absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold text-white ${pillar.color}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {pillar.title}
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-sm leading-relaxed text-slate-600">{pillar.text}</p>
                    <Link
                      href={pillar.href}
                      className="mt-4 inline-block text-xs font-bold text-bsr-green hover:text-bsr-red"
                    >
                      Explore {pillar.title} →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Business Expertise & Core Values */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center gap-2.5 text-bsr-green">
              <Compass className="h-6 w-6" />
              <h2 className="text-xl font-extrabold">Business Expertise</h2>
            </div>
            <ul className="mt-5 space-y-3">
              {about.expertise.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-bsr-dark">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bsr-green" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center gap-2.5 text-bsr-green">
              <Building2 className="h-6 w-6" />
              <h2 className="text-xl font-extrabold">Our Values</h2>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {about.values.map((v) => (
                <div key={v.title} className="rounded-xl bg-bsr-bg p-4">
                  <h3 className="text-sm font-bold text-bsr-green">{v.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-bsr-muted">{v.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Management Team & Milestones Slot (Admin Editable — zero invented stats) */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-extrabold text-bsr-green">Management Team</h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {about.managementTeam.map((member) => (
                  <div
                    key={member.name}
                    className="rounded-2xl border border-slate-200 bg-bsr-bg p-5"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-bsr-green text-white">
                      <Users className="h-6 w-6" />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-bsr-dark">{member.name}</h3>
                    <p className="text-xs font-semibold text-bsr-red">{member.role}</p>
                    <p className="mt-2 text-xs leading-relaxed text-bsr-muted">{member.bio}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full rounded-2xl border border-emerald-200 bg-bsr-green-soft p-6">
                <h2 className="text-xl font-extrabold text-bsr-green">
                  Verified Milestones &amp; Achievements
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-bsr-dark">
                  {about.achievementsNote}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/projects" className="btn-bsr-green text-xs">
                    Explore Projects
                  </Link>
                  <Link href="/contact" className="btn-bsr-red text-xs">
                    Contact Our Office
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose BSR Developers */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-extrabold text-bsr-green sm:text-3xl">
          Why Choose <span className="text-bsr-red">BSR Developers</span>
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {settings.whyChooseUs.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green">
                <DynamicIcon name={item.icon} className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-bsr-dark">{item.title}</h3>
              <p className="mt-1.5 text-sm text-bsr-muted">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
