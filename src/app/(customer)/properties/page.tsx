import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth";
import { PropertyListingsClient } from "@/components/PropertyListingsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Properties — Plots, Flats, Houses, Villas & Farmlands",
  description:
    "Browse verified residential plots, modern apartments, independent houses, luxury villas, and managed farmlands by BSR Developers.",
};

export default async function PropertiesPage() {
  const [categories, initialItems, initialTotal, allLocations, customer] = await Promise.all([
    prisma.propertyCategory
      .findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } })
      .catch(() => []),
    prisma.property
      .findMany({
        where: { isPublished: true, isArchived: false },
        include: {
          category: true,
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        },
        orderBy: { createdAt: "desc" },
        take: 9,
      })
      .catch(() => []),
    prisma.property.count({ where: { isPublished: true, isArchived: false } }).catch(() => 0),
    prisma.property
      .findMany({
        where: { isPublished: true, isArchived: false },
        select: { location: true },
        distinct: ["location"],
      })
      .catch(() => []),
    getCurrentCustomer().catch(() => null),
  ]);

  let savedIds: string[] = [];
  if (customer) {
    const saved = await prisma.savedProperty
      .findMany({ where: { userId: customer.id }, select: { propertyId: true } })
      .catch(() => []);
    savedIds = saved.map((s) => s.propertyId);
  }

  return (
    <div>
      {/* Page Hero Banner */}
      <section className="bg-bsr-green py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
            BSR Developers Portfolio
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            Explore All Properties
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
            Search and filter open plots, modern flats, independent houses, luxury villas, and
            managed farmlands with transparent specifications.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="py-12 text-center text-sm text-bsr-muted">Loading properties...</div>}>
          <PropertyListingsClient
            categories={categories}
            locations={allLocations.map((l) => l.location)}
            savedIds={savedIds}
            initialItems={initialItems}
            initialTotal={initialTotal}
          />
        </Suspense>
      </section>
    </div>
  );
}
