import type { Metadata } from "next";
import { CalendarCheck, CheckCircle2, MapPin, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-data";
import { DEMO_PROPERTIES, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { SiteVisitForm } from "@/components/SiteVisitForm";
import { buildTelUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a Site Visit — BSR Developers",
  description:
    "Schedule an on-site visit to inspect BSR Developers' residential ventures, flats, houses, villas, and managed farmlands.",
};

export default async function SiteVisitPage({
  searchParams,
}: {
  searchParams: Promise<{ propertyId?: string }>;
}) {
  const { propertyId } = await searchParams;
  const demoList = DEMO_PROPERTIES.map((p) => ({
    id: p.id,
    title: p.title,
    location: p.location,
  }));
  const [properties, settings] = await Promise.all([
    hasLiveDatabaseConfig()
      ? prisma.property
          .findMany({
            where: { isPublished: true, isArchived: false },
            select: { id: true, title: true, location: true },
            orderBy: { title: "asc" },
          })
          .catch(() => demoList)
      : Promise.resolve(demoList),
    getSiteSettings(),
  ]);

  const selected = properties.find((p) => p.id === propertyId);

  return (
    <div className="bg-bsr-bg pb-16">
      <section className="bg-bsr-green py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
            Guided Property Walkthroughs
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            Schedule a Site Visit
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
            Select a property, date, and convenient time slot. Our site coordinator will confirm
            your visit and host a complete on-site walkthrough.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 lg:col-span-8">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-bold text-bsr-green">
              <CalendarCheck className="h-5 w-5 text-bsr-red" />
              Site Visit Booking Form
            </h2>
            <SiteVisitForm
              properties={properties}
              defaultPropertyId={selected?.id || ""}
              defaultPropertyName={selected?.title || ""}
            />
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-emerald-200 bg-bsr-green-soft p-6">
              <h3 className="text-lg font-bold text-bsr-green">What to Expect During Your Visit</h3>
              <ul className="mt-4 space-y-3 text-sm text-bsr-dark">
                {[
                  "Dedicated property advisor to walk through layouts and surroundings",
                  "Review available plot numbers, floor plans, and orientation on site",
                  "Clear explanation of pricing, approvals, and buying process",
                  "Zero-obligation family-friendly visit experience",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bsr-green" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-bsr-dark">Visit Coordination Desk</h3>
              <p className="mt-2 flex items-start gap-2 text-xs text-bsr-muted">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bsr-red" />
                {settings.officeAddress}
              </p>
              <a
                href={buildTelUrl(settings.phonePrimary)}
                className="btn-bsr-red mt-4 w-full text-xs"
              >
                <Phone className="h-4 w-4" /> Call {settings.phonePrimary}
              </a>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
