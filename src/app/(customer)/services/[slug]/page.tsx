import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { DEMO_SERVICES, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { EnquiryForm } from "@/components/EnquiryForm";
import { DynamicIcon } from "@/components/DynamicIcon";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = hasLiveDatabaseConfig()
    ? await prisma.service
        .findUnique({ where: { slug } })
        .catch(() => DEMO_SERVICES.find((s) => s.slug === slug) || null)
    : DEMO_SERVICES.find((s) => s.slug === slug) || null;
  if (!service || !service.isActive) notFound();

  const features = Array.isArray(service.features) ? (service.features as string[]) : [];

  return (
    <div className="bg-bsr-bg pb-16">
      <section className="bg-bsr-green py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to All Services
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-bsr-orange">
              <DynamicIcon name={service.icon} className="h-6 w-6" />
            </span>
            <h1 className="font-display text-3xl font-bold sm:text-4xl">{service.title}</h1>
          </div>
          <p className="mt-3 max-w-2xl text-sm text-emerald-100/90">
            {service.shortDescription}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="relative h-72 overflow-hidden rounded-2xl shadow-card sm:h-96">
              <Image
                src={service.imageUrl || "/images/project-clubhouse.jpg"}
                alt={service.title}
                fill
                className="object-cover"
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-bsr-green">How We Help</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {service.fullDescription}
              </p>

              {features.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h3 className="text-base font-bold text-bsr-dark">Key Service Highlights</h3>
                  <ul className="mt-3 space-y-2.5">
                    {features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-bsr-dark">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bsr-green" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="text-lg font-bold text-bsr-green">
                Enquire for {service.title}
              </h2>
              <p className="mb-4 mt-1 text-xs text-bsr-muted">
                Share your requirements and our team will respond with tailored assistance.
              </p>
              <EnquiryForm
                compact
                defaultCategory={service.title}
                source="SERVICE_DETAIL"
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
