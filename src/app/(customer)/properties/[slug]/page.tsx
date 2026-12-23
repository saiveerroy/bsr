import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  Bath,
  BedDouble,
  Building2,
  CalendarCheck,
  Car,
  Compass,
  Download,
  FileCheck2,
  Layers,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-data";
import { DEMO_PROPERTIES, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { PropertyDetailGallery } from "@/components/PropertyDetailGallery";
import { PropertyCard } from "@/components/PropertyCard";
import { EnquiryForm } from "@/components/EnquiryForm";
import { DynamicIcon } from "@/components/DynamicIcon";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  formatExactINR,
  getSafeMapEmbedUrl,
  humanizeEnum,
  resolvePropertyPricing,
  statusBadgeStyle,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dbReady = hasLiveDatabaseConfig();
  const property = dbReady
    ? await prisma.property
        .findUnique({
          where: { slug },
          include: { images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 } },
        })
        .catch(() => DEMO_PROPERTIES.find((p) => p.slug === slug) || null)
    : DEMO_PROPERTIES.find((p) => p.slug === slug) || null;

  if (!property) {
    return { title: "Property Not Found" };
  }

  return {
    title: property.seoTitle || property.title,
    description: property.seoDescription || property.overview || property.description.slice(0, 155),
    openGraph: {
      title: property.seoTitle || property.title,
      description: property.seoDescription || property.overview || property.description.slice(0, 155),
      images: property.images[0]?.url ? [{ url: property.images[0].url }] : undefined,
    },
  };
}

export default async function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const dbReady = hasLiveDatabaseConfig();
  const [property, settings, customer] = await Promise.all([
    dbReady
      ? prisma.property
          .findUnique({
            where: { slug },
            include: {
              category: true,
              project: true,
              images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
              amenities: { include: { amenity: true } },
            },
          })
          .catch(() => DEMO_PROPERTIES.find((p) => p.slug === slug) || null)
      : Promise.resolve(DEMO_PROPERTIES.find((p) => p.slug === slug) || null),
    getSiteSettings(),
    getCurrentCustomer().catch(() => null),
  ]);

  if (!property || !property.isPublished || property.isArchived) {
    notFound();
  }

  // Increment view count quietly when DB is live
  if (dbReady) {
    prisma.property
      .update({ where: { id: property.id }, data: { viewCount: { increment: 1 } } })
      .catch(() => {});
  }

  const [relatedProperties, savedRecord] = await Promise.all([
    dbReady
      ? prisma.property
          .findMany({
            where: {
              isPublished: true,
              isArchived: false,
              categoryId: property.categoryId,
              id: { not: property.id },
            },
            include: {
              category: true,
              images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
            },
            take: 3,
          })
          .catch(() =>
            DEMO_PROPERTIES.filter(
              (p) => p.categoryId === property.categoryId && p.id !== property.id
            ).slice(0, 3)
          )
      : Promise.resolve(
          DEMO_PROPERTIES.filter(
            (p) => p.categoryId === property.categoryId && p.id !== property.id
          ).slice(0, 3)
        ),
    customer
      ? prisma.savedProperty
          .findUnique({
            where: { userId_propertyId: { userId: customer.id, propertyId: property.id } },
          })
          .catch(() => null)
      : Promise.resolve(null),
  ]);

  const specs = Array.isArray(property.specifications)
    ? (property.specifications as Array<{ label: string; value: string }>)
    : [];
  const landmarks = Array.isArray(property.nearbyLandmarks)
    ? (property.nearbyLandmarks as Array<{ name: string; distance: string }>)
    : [];
  const catDetails =
    property.categoryDetails && typeof property.categoryDetails === "object"
      ? (property.categoryDetails as Record<string, string | number | null | undefined>)
      : {};
  const customVariations = Array.isArray(property.customVariations)
    ? (property.customVariations as Array<{
        name: string;
        value: string;
        price?: string;
        area?: string;
        status?: string;
      }>)
    : [];

  const pricing = resolvePropertyPricing(property);
  const mapEmbed = getSafeMapEmbedUrl(property.mapUrl, property.location);
  const whatsAppMsg = `Hello BSR Developers, I am interested in ${property.title}. Please share more details.`;

  // RealEstateListing JSON-LD Structured Data
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.overview || property.description,
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/properties/${property.slug}`,
    image: property.images.map((i) => i.url),
    ...(!pricing.isRequestOnly
      ? {
          offers: {
            "@type": "Offer",
            price:
              property.originalPrice &&
              property.discountedPrice &&
              property.originalPrice > property.discountedPrice
                ? property.discountedPrice
                : property.price,
            priceCurrency: "INR",
            availability:
              property.status === "SOLD"
                ? "https://schema.org/SoldOut"
                : "https://schema.org/InStock",
          },
        }
      : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: property.fullAddress || property.location,
      addressLocality: property.location,
      addressRegion: "Andhra Pradesh",
      addressCountry: "IN",
    },
  };

  const categoryDetailEntries = Object.entries(catDetails).filter(
    ([, val]) => val !== null && val !== undefined && String(val).trim() !== ""
  );

  return (
    <div className="bg-bsr-bg pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 text-xs text-bsr-muted sm:px-6 lg:px-8">
          <Link href="/" className="hover:text-bsr-green">
            Home
          </Link>
          <span>/</span>
          <Link href="/properties" className="hover:text-bsr-green">
            Properties
          </Link>
          <span>/</span>
          <Link href={`/${property.category.slug}`} className="hover:text-bsr-green">
            {property.category.name}
          </Link>
          <span>/</span>
          <span className="truncate font-semibold text-bsr-dark">{property.title}</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Top Property Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card lg:flex-row lg:items-center lg:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-bsr-green px-3 py-1 text-xs font-bold text-white">
                {property.category.name}
              </span>
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${statusBadgeStyle(
                  property.status
                )}`}
              >
                {humanizeEnum(property.status)}
              </span>
              {property.project ? (
                <Link
                  href={`/projects/${property.project.slug}`}
                  className="rounded-full bg-bsr-green-soft px-3 py-0.5 text-xs font-semibold text-bsr-green hover:underline"
                >
                  Project: {property.project.name}
                </Link>
              ) : null}
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold text-bsr-dark sm:text-3xl">
              {property.title}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-bsr-muted">
              <MapPin className="h-4 w-4 shrink-0 text-bsr-red" />
              {property.fullAddress || property.location}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1.5 border-t border-slate-100 pt-4 lg:items-end lg:border-t-0 lg:pt-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-bsr-muted">
                {pricing.label}
              </p>
              {pricing.offerBadge ? (
                <span className="rounded-full bg-bsr-orange px-2.5 py-0.5 text-[10px] font-bold text-white">
                  {pricing.offerBadge}
                </span>
              ) : null}
              {pricing.discountPercent ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  Save {pricing.discountPercent}%
                </span>
              ) : null}
            </div>
            {pricing.originalDisplay ? (
              <p className="text-sm font-medium text-slate-400 line-through">
                {pricing.originalDisplay}
              </p>
            ) : null}
            <p className="text-3xl font-extrabold text-bsr-red">{pricing.displayPrice}</p>
            <p className="text-xs text-bsr-muted">
              {pricing.isRequestOnly
                ? "Contact BSR Developers for verified pricing"
                : `Exact Value: ${pricing.exactDisplay}`}
              {pricing.isNegotiable && !pricing.isRequestOnly ? " • Negotiable" : ""}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 8 Columns: Gallery + Rich Specs */}
          <div className="space-y-6 lg:col-span-8">
            <PropertyDetailGallery
              propertyId={property.id}
              title={property.title}
              slug={property.slug}
              images={property.images}
              videoUrl={property.videoUrl}
              initialSaved={Boolean(savedRecord)}
            />

            {/* Quick Facts Strip */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-4">
              <div className="rounded-xl bg-bsr-bg p-3">
                <span className="flex items-center gap-1.5 text-xs text-bsr-muted">
                  <Maximize2 className="h-3.5 w-3.5 text-bsr-green" /> Total Area
                </span>
                <p className="mt-1 text-sm font-bold text-bsr-dark">
                  {property.area.toLocaleString("en-IN")} {property.areaUnit}
                </p>
              </div>
              <div className="rounded-xl bg-bsr-bg p-3">
                <span className="flex items-center gap-1.5 text-xs text-bsr-muted">
                  <Tag className="h-3.5 w-3.5 text-bsr-green" /> Availability
                </span>
                <p className="mt-1 text-sm font-bold text-bsr-green">
                  {property.status === "SOLD"
                    ? "Sold Out"
                    : `${property.availableUnits ?? 1} Units`}
                </p>
              </div>
              {property.facing ? (
                <div className="rounded-xl bg-bsr-bg p-3">
                  <span className="flex items-center gap-1.5 text-xs text-bsr-muted">
                    <Compass className="h-3.5 w-3.5 text-bsr-green" /> Facing
                  </span>
                  <p className="mt-1 text-sm font-bold text-bsr-dark">{property.facing}</p>
                </div>
              ) : null}
              {property.bedrooms ? (
                <div className="rounded-xl bg-bsr-bg p-3">
                  <span className="flex items-center gap-1.5 text-xs text-bsr-muted">
                    <BedDouble className="h-3.5 w-3.5 text-bsr-green" /> Bedrooms
                  </span>
                  <p className="mt-1 text-sm font-bold text-bsr-dark">{property.bedrooms} BHK</p>
                </div>
              ) : null}
              {property.bathrooms ? (
                <div className="rounded-xl bg-bsr-bg p-3">
                  <span className="flex items-center gap-1.5 text-xs text-bsr-muted">
                    <Bath className="h-3.5 w-3.5 text-bsr-green" /> Bathrooms
                  </span>
                  <p className="mt-1 text-sm font-bold text-bsr-dark">{property.bathrooms}</p>
                </div>
              ) : null}
              {property.floors ? (
                <div className="rounded-xl bg-bsr-bg p-3">
                  <span className="flex items-center gap-1.5 text-xs text-bsr-muted">
                    <Layers className="h-3.5 w-3.5 text-bsr-green" /> Floors
                  </span>
                  <p className="mt-1 text-sm font-bold text-bsr-dark">{property.floors}</p>
                </div>
              ) : null}
              {property.parking ? (
                <div className="rounded-xl bg-bsr-bg p-3">
                  <span className="flex items-center gap-1.5 text-xs text-bsr-muted">
                    <Car className="h-3.5 w-3.5 text-bsr-green" /> Parking
                  </span>
                  <p className="mt-1 text-sm font-bold text-bsr-dark">{property.parking}</p>
                </div>
              ) : null}
              {property.possessionDate ? (
                <div className="rounded-xl bg-bsr-bg p-3">
                  <span className="flex items-center gap-1.5 text-xs text-bsr-muted">
                    <Building2 className="h-3.5 w-3.5 text-bsr-green" /> Possession
                  </span>
                  <p className="mt-1 text-sm font-bold text-bsr-dark">{property.possessionDate}</p>
                </div>
              ) : null}
            </div>

            {/* Overview & Description */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-bsr-green">Overview &amp; Description</h2>
              {property.overview ? (
                <p className="mt-3 rounded-xl bg-bsr-green-soft/60 p-4 text-sm font-medium leading-relaxed text-bsr-dark">
                  {property.overview}
                </p>
              ) : null}
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {property.description}
              </p>

              {/* Approvals & RERA */}
              {(property.approvalDetails || property.reraNumber) && (
                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  {property.approvalDetails && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5">
                      <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-bsr-green" />
                      <div>
                        <p className="text-xs font-bold text-bsr-green">Approval Details</p>
                        <p className="mt-0.5 text-xs text-bsr-dark">{property.approvalDetails}</p>
                      </div>
                    </div>
                  )}
                  {property.reraNumber && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-bsr-green" />
                      <div>
                        <p className="text-xs font-bold text-bsr-green">RERA Registration</p>
                        <p className="mt-0.5 text-xs text-bsr-dark">{property.reraNumber}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Custom Property Variations & Options */}
            {customVariations.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">
                  Property Variations &amp; Available Options
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                    <thead className="bg-bsr-bg text-xs font-bold uppercase tracking-wider text-bsr-muted">
                      <tr>
                        <th className="px-4 py-2.5">Attribute</th>
                        <th className="px-4 py-2.5">Option / Detail</th>
                        <th className="px-4 py-2.5">Area</th>
                        <th className="px-4 py-2.5">Price</th>
                        <th className="px-4 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customVariations.map((v, i) => (
                        <tr key={i} className="hover:bg-bsr-bg/50">
                          <td className="px-4 py-3 font-semibold text-bsr-green">{v.name}</td>
                          <td className="px-4 py-3 font-medium text-bsr-dark">{v.value}</td>
                          <td className="px-4 py-3 text-bsr-muted">{v.area || "—"}</td>
                          <td className="px-4 py-3 font-bold text-bsr-red">{v.price || "—"}</td>
                          <td className="px-4 py-3">
                            {v.status ? (
                              <span className="rounded-full bg-bsr-green-soft px-2.5 py-0.5 text-xs font-semibold text-bsr-green">
                                {v.status}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Category-Specific Property Highlights */}
            {categoryDetailEntries.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">
                  {property.category.name} Specifications
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {categoryDetailEntries.map(([key, value]) => {
                    const label = key
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (s) => s.toUpperCase());
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-bsr-bg px-4 py-3 text-sm"
                      >
                        <span className="text-bsr-muted">{label}</span>
                        <span className="font-bold text-bsr-dark">
                          {typeof value === "number" && key.toLowerCase().includes("price")
                            ? formatExactINR(value)
                            : String(value)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Amenities */}
            {property.amenities.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">Amenities &amp; Features</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {property.amenities.map(({ amenity }) => (
                    <div
                      key={amenity.id}
                      className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-bsr-bg px-3.5 py-3 text-sm font-medium text-bsr-dark"
                    >
                      <DynamicIcon name={amenity.icon} className="h-4 w-4 shrink-0 text-bsr-green" />
                      <span>{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Project Specifications & Nearby Landmarks */}
            {(specs.length > 0 || landmarks.length > 0) && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {specs.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-bsr-green">Project Specifications</h2>
                    <dl className="mt-4 divide-y divide-slate-100 text-sm">
                      {specs.map((sp, i) => (
                        <div key={i} className="flex justify-between gap-3 py-2.5">
                          <dt className="text-bsr-muted">{sp.label}</dt>
                          <dd className="text-right font-semibold text-bsr-dark">{sp.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {landmarks.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-bsr-green">Nearby Landmarks</h2>
                    <ul className="mt-4 divide-y divide-slate-100 text-sm">
                      {landmarks.map((lm, i) => (
                        <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                          <span className="flex items-center gap-2 text-bsr-dark">
                            <MapPin className="h-3.5 w-3.5 text-bsr-red" />
                            {lm.name}
                          </span>
                          <span className="rounded-full bg-bsr-green-soft px-2.5 py-0.5 text-xs font-bold text-bsr-green">
                            {lm.distance}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Floor Plan, Layout Plan & Brochure Downloads */}
            {(property.floorPlanUrl || property.layoutPlanUrl || property.brochureUrl) && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">
                  Plans &amp; Downloadable Documents
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {property.floorPlanUrl && (
                    <div className="overflow-hidden rounded-xl border border-slate-200 p-3">
                      <p className="mb-2 text-xs font-bold text-bsr-dark">Floor Plan</p>
                      {property.floorPlanUrl.endsWith(".pdf") ? (
                        <a
                          href={property.floorPlanUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-bsr-outline w-full text-xs"
                        >
                          <Download className="h-4 w-4" /> View Floor Plan PDF
                        </a>
                      ) : (
                        <div className="relative h-48 overflow-hidden rounded-lg">
                          <Image
                            src={property.floorPlanUrl}
                            alt="Floor Plan"
                            fill
                            className="object-contain"
                          />
                        </div>
                      )}
                    </div>
                  )}
                  {property.layoutPlanUrl && (
                    <div className="overflow-hidden rounded-xl border border-slate-200 p-3">
                      <p className="mb-2 text-xs font-bold text-bsr-dark">Layout Plan</p>
                      {property.layoutPlanUrl.endsWith(".pdf") ? (
                        <a
                          href={property.layoutPlanUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-bsr-outline w-full text-xs"
                        >
                          <Download className="h-4 w-4" /> View Layout Plan PDF
                        </a>
                      ) : (
                        <div className="relative h-48 overflow-hidden rounded-lg">
                          <Image
                            src={property.layoutPlanUrl}
                            alt="Layout Plan"
                            fill
                            className="object-contain"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {property.brochureUrl && (
                  <div className="mt-4">
                    <a
                      href={property.brochureUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="btn-bsr-green"
                    >
                      <Download className="h-4 w-4" />
                      Download Property Brochure
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Google Maps Location */}
            {mapEmbed && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">Location Map</h2>
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                  <iframe
                    src={mapEmbed}
                    title={`${property.title} Location Map`}
                    loading="lazy"
                    className="h-72 w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right 4 Columns: Sticky Action Panel & Inline Enquiry Form */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              {/* Direct Contact Actions */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <h3 className="text-base font-bold text-bsr-green">Instant Assistance</h3>
                <p className="mt-1 text-xs text-bsr-muted">
                  Speak with a BSR Developers advisor for layout copies, pricing, or a guided visit.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <a
                    href={buildTelUrl(settings.phonePrimary)}
                    className="btn-bsr-red w-full py-2.5 text-xs"
                  >
                    <Phone className="h-4 w-4" />
                    Call Now
                  </a>
                  <a
                    href={buildWhatsAppUrl(settings.whatsappNumber, whatsAppMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>

                <Link
                  href={`/site-visit?propertyId=${property.id}`}
                  className="btn-bsr-green mt-2.5 w-full py-2.5 text-xs"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Book a Site Visit
                </Link>

                {property.brochureUrl && (
                  <a
                    href={property.brochureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-bsr-outline mt-2.5 w-full py-2.5 text-xs"
                  >
                    <Download className="h-4 w-4" />
                    Download Brochure
                  </a>
                )}
              </div>

              {/* Inline Property Enquiry Form */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <h3 className="text-base font-bold text-bsr-dark">Enquire About This Property</h3>
                <p className="mb-4 mt-1 text-xs text-bsr-muted">
                  Receive an instant enquiry tracking ID and prompt callback from our sales team.
                </p>
                <EnquiryForm
                  compact
                  defaultPropertyId={property.id}
                  defaultPropertyName={property.title}
                  defaultCategory={property.category.name}
                  defaultLocation={property.location}
                  source="PROPERTY_DETAIL"
                />
              </div>
            </div>
          </aside>
        </div>

        {/* Related Properties */}
        {relatedProperties.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-extrabold text-bsr-green">
              Related <span className="text-bsr-red">{property.category.name}</span>
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProperties.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
