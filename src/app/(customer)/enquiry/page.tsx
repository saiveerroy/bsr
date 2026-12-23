import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-data";
import { DEMO_PROPERTIES, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Phone, MessageCircle, ShieldCheck } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Property Enquiry — BSR Developers",
  description:
    "Submit a property enquiry with BSR Developers for residential plots, flats, independent houses, villas, or farmlands.",
};

export default async function EnquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ propertyId?: string; category?: string; location?: string }>;
}) {
  const sp = await searchParams;
  const demoList = DEMO_PROPERTIES.map((p) => ({
    id: p.id,
    title: p.title,
    category: { name: p.category.name },
  }));
  const [properties, settings] = await Promise.all([
    hasLiveDatabaseConfig()
      ? prisma.property
          .findMany({
            where: { isPublished: true, isArchived: false },
            select: { id: true, title: true, category: { select: { name: true } } },
            orderBy: { title: "asc" },
          })
          .catch(() => demoList)
      : Promise.resolve(demoList),
    getSiteSettings(),
  ]);

  const selectedProp = properties.find((p) => p.id === sp.propertyId);

  return (
    <div className="bg-bsr-bg pb-16">
      <section className="bg-bsr-green py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
            Dedicated Property Desk
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            Submit a Property Enquiry
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
            Tell us what you are looking for and receive a unique enquiry tracking ID with prompt
            assistance from our advisors.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 lg:col-span-8">
            <h2 className="mb-5 text-xl font-bold text-bsr-green">Your Requirement Details</h2>
            <EnquiryForm
              properties={properties}
              defaultPropertyId={selectedProp?.id || ""}
              defaultPropertyName={selectedProp?.title || ""}
              defaultCategory={sp.category || selectedProp?.category?.name || ""}
              defaultLocation={sp.location || ""}
              source="ENQUIRY_PAGE"
            />
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-emerald-200 bg-bsr-green-soft p-6">
              <h3 className="text-lg font-bold text-bsr-green">Direct Assistance</h3>
              <p className="mt-2 text-sm text-bsr-dark">
                Prefer speaking directly with a property coordinator? Connect via phone or WhatsApp.
              </p>
              <div className="mt-5 space-y-3">
                <a href={buildTelUrl(settings.phonePrimary)} className="btn-bsr-red w-full">
                  <Phone className="h-4 w-4" /> Call {settings.phonePrimary}
                </a>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    "Hello BSR Developers, I would like to enquire about available properties."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <ShieldCheck className="h-8 w-8 text-bsr-green" />
              <h3 className="mt-3 text-base font-bold text-bsr-dark">Your Privacy Matters</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-bsr-muted">
                Every enquiry is logged securely in our management system with a unique tracking ID
                and handled only by authorized BSR Developers staff.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
