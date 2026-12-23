import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarCheck,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-data";
import { HeroCarousel } from "@/components/HeroCarousel";
import { PropertySearchBar } from "@/components/PropertySearchBar";
import { PropertyCard } from "@/components/PropertyCard";
import { DynamicIcon } from "@/components/DynamicIcon";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  getSafeMapEmbedUrl,
  humanizeEnum,
  statusBadgeStyle,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    customer,
    banners,
    categories,
    featuredProperties,
    latestProperties,
    projects,
    services,
    galleryItems,
    testimonials,
    amenities,
    allLocations,
  ] = await Promise.all([
    getSiteSettings(),
    getCurrentCustomer().catch(() => null),
    prisma.banner
      .findMany({
        where: { placement: "HERO", isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      })
      .catch(() => []),
    prisma.propertyCategory
      .findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: { properties: { where: { isPublished: true, isArchived: false } } },
          },
        },
        orderBy: { sortOrder: "asc" },
      })
      .catch(() => []),
    prisma.property
      .findMany({
        where: { isPublished: true, isArchived: false, isFeatured: true },
        include: {
          category: true,
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      })
      .catch(() => []),
    prisma.property
      .findMany({
        where: { isPublished: true, isArchived: false },
        include: {
          category: true,
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      })
      .catch(() => []),
    prisma.project
      .findMany({
        where: { isPublished: true, isArchived: false },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 6,
      })
      .catch(() => []),
    prisma.service
      .findMany({
        where: { isActive: true, isFeatured: true },
        orderBy: { sortOrder: "asc" },
        take: 6,
      })
      .catch(() => []),
    prisma.galleryItem
      .findMany({
        where: { isPublished: true, mediaType: "IMAGE" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: 8,
      })
      .catch(() => []),
    prisma.testimonial
      .findMany({
        where: { isApproved: true },
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        take: 6,
      })
      .catch(() => []),
    prisma.amenity.findMany({ orderBy: { name: "asc" } }).catch(() => []),
    prisma.property
      .findMany({
        where: { isPublished: true, isArchived: false },
        select: { location: true },
        distinct: ["location"],
      })
      .catch(() => []),
  ]);

  let savedIds: string[] = [];
  if (customer) {
    const saved = await prisma.savedProperty
      .findMany({ where: { userId: customer.id }, select: { propertyId: true } })
      .catch(() => []);
    savedIds = saved.map((s) => s.propertyId);
  }

  const locations = allLocations.map((l) => l.location).filter(Boolean);

  const orderedSections = [...settings.homepageSections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const mapEmbed = getSafeMapEmbedUrl(
    settings.googleMapsEmbedUrl,
    settings.officeAddress.includes("Configure") ? "Hyderabad, Telangana" : settings.officeAddress
  );

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case "hero":
        return <HeroCarousel key="hero" banners={banners} />;

      case "search":
        return (
          <PropertySearchBar
            key="search"
            categories={categories}
            locations={locations}
            amenities={amenities}
          />
        );

      case "categories":
        return (
          <section key="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="section-heading-wrap">
                <span className="section-heading-line" />
                <h2 className="text-2xl font-extrabold tracking-tight text-bsr-green sm:text-3xl">
                  Explore by <span className="text-bsr-red">Category</span>
                </h2>
                <span className="section-heading-line" />
              </div>
              <p className="mt-2 text-sm text-bsr-muted">
                Browse residential ventures, modern living spaces, and managed farmlands
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/${cat.slug}`}
                  className="group relative overflow-hidden rounded-2xl bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover"
                >
                  <div className="relative h-36 overflow-hidden sm:h-44">
                    <Image
                      src={cat.coverImage || "/images/hero-ventures.jpg"}
                      alt={cat.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute right-2.5 top-2.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {cat._count.properties} Listed
                    </div>
                  </div>
                  <div
                    className="flex items-center justify-center gap-2 px-3 py-3 text-white transition-all"
                    style={{ backgroundColor: cat.accentColor || "#C90000" }}
                  >
                    <DynamicIcon name={cat.icon} className="h-4 w-4 shrink-0" />
                    <span className="text-sm font-bold tracking-wide sm:text-base">
                      {cat.name}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );

      case "featured":
        return (
          <section key="featured" className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <div className="section-heading-wrap">
                  <span className="section-heading-line" />
                  <h2 className="text-2xl font-extrabold tracking-tight text-bsr-green sm:text-3xl">
                    Featured <span className="text-bsr-red">Properties</span>
                  </h2>
                  <span className="section-heading-line" />
                </div>
                <p className="mt-2 text-sm text-bsr-muted">
                  Handpicked properties in prime locations selected by the BSR Developers team
                </p>
              </div>

              {featuredProperties.length === 0 ? (
                <p className="mt-8 text-center text-sm text-bsr-muted">
                  No featured properties are currently published. Mark properties as Featured in the Admin Panel.
                </p>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredProperties.map((prop) => (
                    <PropertyCard
                      key={prop.id}
                      property={prop}
                      initialSaved={savedIds.includes(prop.id)}
                    />
                  ))}
                </div>
              )}

              <div className="mt-9 text-center">
                <Link href="/properties" className="btn-bsr-red px-7 py-3">
                  View All Properties
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        );

      case "latest":
        return (
          <section key="latest" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
                  Fresh From Our Portfolio
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-bsr-green sm:text-3xl">
                  Latest <span className="text-bsr-red">Properties</span>
                </h2>
              </div>
              <Link
                href="/properties?sort=latest"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-bsr-green hover:text-bsr-red"
              >
                Explore All Listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestProperties.map((prop) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  initialSaved={savedIds.includes(prop.id)}
                />
              ))}
            </div>
          </section>
        );

      case "projects":
        return (
          <section key="projects" className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <div className="section-heading-wrap">
                  <span className="section-heading-line" />
                  <h2 className="text-2xl font-extrabold text-bsr-green sm:text-3xl">
                    Our <span className="text-bsr-red">Projects</span>
                  </h2>
                  <span className="section-heading-line" />
                </div>
                <p className="mt-2 text-sm text-bsr-muted">
                  Ongoing, completed, and upcoming developments across ventures, residences, and farmlands
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((proj) => (
                  <article
                    key={proj.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition hover:shadow-card-hover"
                  >
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="relative h-52 overflow-hidden bg-slate-100"
                    >
                      <Image
                        src={proj.bannerImage || "/images/project-clubhouse.jpg"}
                        alt={proj.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span
                        className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-sm ${statusBadgeStyle(
                          proj.status
                        )}`}
                      >
                        {humanizeEnum(proj.status)}
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <span className="text-xs font-bold uppercase tracking-wide text-bsr-orange">
                        {proj.category}
                      </span>
                      <Link
                        href={`/projects/${proj.slug}`}
                        className="mt-1 text-lg font-bold text-bsr-dark group-hover:text-bsr-green"
                      >
                        {proj.name}
                      </Link>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-bsr-muted">
                        <MapPin className="h-3.5 w-3.5 text-bsr-red" />
                        {proj.location}
                      </p>
                      <p className="mt-3 line-clamp-2 text-sm text-bsr-muted">
                        {proj.description}
                      </p>

                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-bsr-muted">Project Progress</span>
                          <span className="text-bsr-green">{proj.progressPercentage}%</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-bsr-green transition-all"
                            style={{ width: `${Math.min(100, Math.max(0, proj.progressPercentage))}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                        <Link
                          href={`/projects/${proj.slug}`}
                          className="text-xs font-bold text-bsr-green hover:text-bsr-red"
                        >
                          Project Details →
                        </Link>
                        <Link
                          href={`/enquiry?category=${encodeURIComponent(proj.category)}&location=${encodeURIComponent(proj.location)}`}
                          className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-bsr-red hover:bg-bsr-red hover:text-white"
                        >
                          Enquire
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Link href="/projects" className="btn-bsr-green px-7 py-3">
                  Explore All Projects
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        );

      case "services":
        return (
          <section key="services" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="section-heading-wrap">
                <span className="section-heading-line" />
                <h2 className="text-2xl font-extrabold text-bsr-green sm:text-3xl">
                  Our <span className="text-bsr-red">Services</span>
                </h2>
                <span className="section-heading-line" />
              </div>
              <p className="mt-2 text-sm text-bsr-muted">
                Comprehensive real estate development, farmland creation, construction, and buyer assistance
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => (
                <Link
                  key={svc.id}
                  href={`/services/${svc.slug}`}
                  className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-bsr-green/40 hover:shadow-card-hover"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green transition group-hover:bg-bsr-green group-hover:text-white">
                    <DynamicIcon name={svc.icon} className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-bsr-dark group-hover:text-bsr-green">
                    {svc.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-bsr-muted">
                    {svc.shortDescription}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-bsr-red">
                    Learn More
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link href="/services" className="btn-bsr-outline">
                View All Services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        );

      case "whyChoose":
        return (
          <section key="whyChoose" className="bg-bsr-green py-16 text-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-2xl text-center">
                <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-bsr-orange">
                  Built on Clarity &amp; Care
                </span>
                <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  Why Choose BSR Developers
                </h2>
                <p className="mt-2 text-sm text-emerald-100/85">
                  Our focus is helping every family navigate ventures, farmlands, and homes with honest guidance.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {settings.whyChooseUs.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm transition hover:bg-white/10"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bsr-orange/20 text-bsr-orange">
                      <DynamicIcon name={item.icon} className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-emerald-100/80">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "gallery":
        return (
          <section key="gallery" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
                  Visual Showcase
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-bsr-green sm:text-3xl">
                  Project <span className="text-bsr-red">Gallery</span>
                </h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-bsr-green hover:text-bsr-red"
              >
                Open Full Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {galleryItems.map((item) => (
                <Link
                  key={item.id}
                  href="/gallery"
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-200 shadow-sm"
                >
                  <Image
                    src={item.url}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/75 via-transparent to-transparent p-3 opacity-90 transition group-hover:opacity-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-bsr-orange">
                      {humanizeEnum(item.category)}
                    </span>
                    <p className="line-clamp-1 text-xs font-semibold text-white">
                      {item.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );

      case "testimonials":
        return (
          <section key="testimonials" className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <div className="section-heading-wrap">
                  <span className="section-heading-line" />
                  <h2 className="text-2xl font-extrabold text-bsr-green sm:text-3xl">
                    Customer <span className="text-bsr-red">Testimonials</span>
                  </h2>
                  <span className="section-heading-line" />
                </div>
                <p className="mt-2 text-sm text-bsr-muted">
                  Verified feedback moderated and published by the BSR Developers team
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col rounded-2xl border border-slate-200/80 bg-bsr-bg p-6 shadow-sm"
                  >
                    <Quote className="h-7 w-7 text-bsr-orange/70" />
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-bsr-dark">
                      &ldquo;{t.content}&rdquo;
                    </p>
                    <div className="mt-4 flex items-center gap-1 text-bsr-orange">
                      {Array.from({ length: Math.min(5, Math.max(1, t.rating)) }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <div className="mt-3 border-t border-slate-200/70 pt-3">
                      <p className="text-sm font-bold text-bsr-green">{t.customerName}</p>
                      <p className="text-xs text-bsr-muted">
                        {[t.customerRole, t.location].filter(Boolean).join(" • ")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "siteVisit":
        return (
          <section key="siteVisit" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-bsr-green shadow-xl">
              <Image
                src="/images/project-clubhouse.jpg"
                alt="Schedule a BSR Developers Site Visit"
                fill
                className="object-cover opacity-25"
              />
              <div className="relative z-10 flex flex-col items-start justify-between gap-6 p-8 sm:p-12 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-bsr-orange px-3.5 py-1 text-xs font-bold text-white">
                    <CalendarCheck className="h-3.5 w-3.5" />
                    On-Site Experience
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-4xl">
                    Schedule a Guided Site Visit
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-emerald-50/90 sm:text-base">
                    Walk the location, inspect internal roads, floor plans, and surroundings firsthand
                    with a dedicated BSR Developers property coordinator.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/site-visit" className="btn-bsr-red px-7 py-3.5 text-sm font-bold">
                    <CalendarCheck className="h-4 w-4" />
                    Book Site Visit
                  </Link>
                  <Link
                    href="/enquiry"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white hover:text-bsr-green"
                  >
                    Request Callback
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );

      case "contact":
        return (
          <section key="contact" className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
                    Connect With Our Team
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-bsr-green sm:text-3xl">
                    Get in Touch with <span className="text-bsr-red">BSR Developers</span>
                  </h2>
                  <p className="mt-2 text-sm text-bsr-muted">
                    Reach our office for property brochures, availability details, site visits, or buying assistance.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <a
                      href={buildTelUrl(settings.phonePrimary)}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-bsr-bg p-4 transition hover:border-bsr-green"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bsr-green text-white">
                        <Phone className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-bsr-muted">Call Us</p>
                        <p className="text-sm font-bold text-bsr-dark">{settings.phonePrimary}</p>
                      </div>
                    </a>

                    <a
                      href={buildWhatsAppUrl(
                        settings.whatsappNumber,
                        "Hello BSR Developers, I would like property information."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-bsr-bg p-4 transition hover:border-bsr-green"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                        <MessageCircle className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-bsr-muted">WhatsApp</p>
                        <p className="text-sm font-bold text-bsr-dark">{settings.whatsappNumber}</p>
                      </div>
                    </a>

                    <a
                      href={`mailto:${settings.email}`}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-bsr-bg p-4 transition hover:border-bsr-green"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bsr-red text-white">
                        <Mail className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-bsr-muted">Email</p>
                        <p className="truncate text-sm font-bold text-bsr-dark">{settings.email}</p>
                      </div>
                    </a>

                    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-bsr-bg p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bsr-orange text-white">
                        <MapPin className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-bsr-muted">Office Address</p>
                        <p className="text-xs font-medium leading-relaxed text-bsr-dark">
                          {settings.officeAddress}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href="/contact" className="btn-bsr-green">
                      Visit Contact Page
                    </Link>
                    <Link href="/enquiry" className="btn-bsr-red">
                      Send Property Enquiry
                    </Link>
                  </div>
                </div>

                {/* Google Maps Embed */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                  {mapEmbed ? (
                    <iframe
                      src={mapEmbed}
                      title="BSR Developers Office Location Map"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-[340px] w-full lg:h-full"
                    />
                  ) : (
                    <div className="flex h-[320px] items-center justify-center p-6 text-center text-sm text-bsr-muted">
                      Configure Google Maps Embed URL in Admin Dashboard -&gt; Settings.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return <>{orderedSections.map((sec) => renderSection(sec.id))}</>;
}
