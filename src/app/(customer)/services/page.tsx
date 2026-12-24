import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { DEMO_SERVICES, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { DynamicIcon } from "@/components/DynamicIcon";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Services — Ventures, Farmlands, Construction & Advisory",
  description:
    "Explore BSR Developers' real estate services: Residential Ventures, Farmland Development, Residential & Commercial Construction, Consultation, Buying Assistance, and Site Visits.",
};

export default async function ServicesPage() {
  const services = hasLiveDatabaseConfig()
    ? await prisma.service
        .findMany({
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        })
        .catch(() => DEMO_SERVICES)
    : DEMO_SERVICES;

  return (
    <div className="bg-bsr-bg pb-16">
      <section className="bg-bsr-green py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
            End-to-End Real Estate Solutions
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Our Services</h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
            From plotted residential ventures and agricultural farmlands to custom construction
            and buying guidance, every service is structured around customer clarity.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc) => (
            <article
              key={svc.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
            >
              <Link
                href={`/services/${svc.slug}`}
                className="relative h-48 overflow-hidden bg-slate-100"
              >
                <Image
                  src={svc.imageUrl || "/images/project-clubhouse.jpg"}
                  alt={svc.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-xl bg-bsr-green text-white shadow-md">
                  <DynamicIcon name={svc.icon} className="h-5 w-5" />
                </div>
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <Link
                  href={`/services/${svc.slug}`}
                  className="text-lg font-bold text-bsr-dark group-hover:text-bsr-green"
                >
                  {svc.title}
                </Link>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-bsr-muted">
                  {svc.shortDescription}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <Link
                    href={`/services/${svc.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-bsr-green hover:text-bsr-red"
                  >
                    Service Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/enquiry?category=${encodeURIComponent(svc.title)}`}
                    className="rounded-lg bg-bsr-green-soft px-3 py-1.5 text-xs font-bold text-bsr-green transition hover:bg-bsr-green hover:text-white"
                  >
                    Enquire
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
