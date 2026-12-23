import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth";
import { DEMO_CATEGORIES, DEMO_PROPERTIES, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { PropertyListingsClient } from "@/components/PropertyListingsClient";
import { formatExactINR, resolvePropertyPricing } from "@/lib/format";

type CategoryConfig = {
  slug: string;
  heading: string;
  subheading: string;
  highlights: string[];
};

export async function CategoryPageView({ config }: { config: CategoryConfig }) {
  const dbReady = hasLiveDatabaseConfig();
  const demoMatching = DEMO_PROPERTIES.filter((p) => p.category.slug === config.slug);
  const [categories, initialItems, initialTotal, allLocations, customer] = await Promise.all([
    dbReady
      ? prisma.propertyCategory
          .findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } })
          .catch(() => DEMO_CATEGORIES)
      : Promise.resolve(DEMO_CATEGORIES),
    dbReady
      ? prisma.property
          .findMany({
            where: {
              isPublished: true,
              isArchived: false,
              category: { slug: config.slug },
            },
            include: {
              category: true,
              images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
            },
            orderBy: { createdAt: "desc" },
            take: 9,
          })
          .catch(() => demoMatching)
      : Promise.resolve(demoMatching),
    dbReady
      ? prisma.property
          .count({
            where: {
              isPublished: true,
              isArchived: false,
              category: { slug: config.slug },
            },
          })
          .catch(() => demoMatching.length)
      : Promise.resolve(demoMatching.length),
    dbReady
      ? prisma.property
          .findMany({
            where: { isPublished: true, isArchived: false, category: { slug: config.slug } },
            select: { location: true },
            distinct: ["location"],
          })
          .catch(() => demoMatching.map((p) => ({ location: p.location })))
      : Promise.resolve(demoMatching.map((p) => ({ location: p.location }))),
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
      {/* Category Header */}
      <section className="bg-bsr-green py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
                BSR Developers Category
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
                {config.heading}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/85">
                {config.subheading}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {config.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-bsr-orange" />
                    {h}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/site-visit" className="btn-bsr-red text-xs sm:text-sm">
                Book Site Visit
              </Link>
              <Link
                href={`/enquiry?category=${encodeURIComponent(config.heading)}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white hover:text-bsr-green sm:text-sm"
              >
                Enquire Now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category-Specific Comparison Snapshot */}
      {initialItems.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-bsr-green-soft/50 px-5 py-3.5">
              <h2 className="text-sm font-bold text-bsr-green">
                Quick {config.heading} Specification Matrix
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                <thead className="bg-slate-50 font-semibold text-bsr-muted">
                  <tr>
                    <th className="px-4 py-3">Property</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Size / Area</th>
                    <th className="px-4 py-3">Key Category Details</th>
                    <th className="px-4 py-3">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {initialItems.slice(0, 5).map((item) => {
                    const details =
                      item.categoryDetails && typeof item.categoryDetails === "object"
                        ? (item.categoryDetails as Record<string, string | number>)
                        : {};
                    const summaryChips = Object.entries(details)
                      .slice(0, 4)
                      .map(([k, v]) => {
                        const label = k.replace(/([A-Z])/g, " $1");
                        const val =
                          typeof v === "number" && k.toLowerCase().includes("price")
                            ? formatExactINR(v)
                            : String(v);
                        return `${label}: ${val}`;
                      });
                    return (
                      <tr key={item.id} className="hover:bg-bsr-bg/60">
                        <td className="px-4 py-3 font-bold text-bsr-dark">
                          <Link
                            href={`/properties/${item.slug}`}
                            className="hover:text-bsr-green hover:underline"
                          >
                            {item.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-bsr-muted">{item.location}</td>
                        <td className="px-4 py-3 font-semibold">
                          {item.area.toLocaleString("en-IN")} {item.areaUnit}
                        </td>
                        <td className="px-4 py-3 text-bsr-muted">
                          {summaryChips.length > 0 ? summaryChips.join(" • ") : item.facing || "—"}
                        </td>
                        <td className="px-4 py-3 font-bold text-bsr-red">
                          {resolvePropertyPricing(item).displayPrice}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Full Interactive Listings */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="py-12 text-center text-sm text-bsr-muted">Loading...</div>}>
          <PropertyListingsClient
            categories={categories}
            locations={allLocations.map((l) => l.location)}
            fixedCategorySlug={config.slug}
            savedIds={savedIds}
            initialItems={initialItems}
            initialTotal={initialTotal}
          />
        </Suspense>
      </section>
    </div>
  );
}
