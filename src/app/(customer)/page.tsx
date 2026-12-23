import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Star,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-data";
import {
  DEMO_AMENITIES,
  DEMO_BANNERS,
  DEMO_CATEGORIES,
  DEMO_GALLERY,
  DEMO_PROJECTS,
  DEMO_PROPERTIES,
  DEMO_SERVICES,
  DEMO_TESTIMONIALS,
  hasLiveDatabaseConfig,
} from "@/lib/demo-data";
import { HeroCarousel } from "@/components/HeroCarousel";
import { PropertySearchBar } from "@/components/PropertySearchBar";
import { PropertyCard } from "@/components/PropertyCard";
import { DynamicIcon } from "@/components/DynamicIcon";
import { ScrollReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  getSafeMapEmbedUrl,
  humanizeEnum,
  statusBadgeStyle,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dbReady = hasLiveDatabaseConfig();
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
    dbReady
      ? prisma.banner
          .findMany({
            where: { placement: "HERO", isActive: true },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          })
          .catch(() => DEMO_BANNERS)
      : Promise.resolve(DEMO_BANNERS),
    dbReady
      ? prisma.propertyCategory
          .findMany({
            where: { isActive: true },
            include: {
              _count: {
                select: { properties: { where: { isPublished: true, isArchived: false } } },
              },
            },
            orderBy: { sortOrder: "asc" },
          })
          .catch(() => DEMO_CATEGORIES)
      : Promise.resolve(DEMO_CATEGORIES),
    dbReady
      ? prisma.property
          .findMany({
            where: { isPublished: true, isArchived: false, isFeatured: true },
            include: {
              category: true,
              images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
            },
            orderBy: { createdAt: "desc" },
            take: 6,
          })
          .catch(() => DEMO_PROPERTIES.filter((p) => p.isFeatured))
      : Promise.resolve(DEMO_PROPERTIES.filter((p) => p.isFeatured)),
    dbReady
      ? prisma.property
          .findMany({
            where: { isPublished: true, isArchived: false },
            include: {
              category: true,
              images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
            },
            orderBy: { createdAt: "desc" },
            take: 6,
          })
          .catch(() => DEMO_PROPERTIES.slice(0, 6))
      : Promise.resolve(DEMO_PROPERTIES.slice(0, 6)),
    dbReady
      ? prisma.project
          .findMany({
            where: { isPublished: true, isArchived: false },
            orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
            take: 6,
          })
          .catch(() => DEMO_PROJECTS)
      : Promise.resolve(DEMO_PROJECTS),
    dbReady
      ? prisma.service
          .findMany({
            where: { isActive: true, isFeatured: true },
            orderBy: { sortOrder: "asc" },
            take: 6,
          })
          .catch(() => DEMO_SERVICES.slice(0, 6))
      : Promise.resolve(DEMO_SERVICES.slice(0, 6)),
    dbReady
      ? prisma.galleryItem
          .findMany({
            where: { isPublished: true, mediaType: "IMAGE" },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
            take: 8,
          })
          .catch(() => DEMO_GALLERY)
      : Promise.resolve(DEMO_GALLERY),
    dbReady
      ? prisma.testimonial
          .findMany({
            where: { isApproved: true },
            orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
            take: 6,
          })
          .catch(() => DEMO_TESTIMONIALS)
      : Promise.resolve(DEMO_TESTIMONIALS),
    dbReady
      ? prisma.amenity.findMany({ orderBy: { name: "asc" } }).catch(() => DEMO_AMENITIES)
      : Promise.resolve(DEMO_AMENITIES),
    dbReady
      ? prisma.property
          .findMany({
            where: { isPublished: true, isArchived: false },
            select: { location: true },
            distinct: ["location"],
          })
          .catch(() => DEMO_PROPERTIES.map((p) => ({ location: p.location })))
      : Promise.resolve(DEMO_PROPERTIES.map((p) => ({ location: p.location }))),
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

  const mapEmbed = getSafeMapEmbedUrl(settings.googleMapsEmbedUrl, settings.officeAddress);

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
            <ScrollReveal className="text-center">
              <div className="section-heading-wrap">
                <span className="section-heading-line" />
                <h2 className="text-2xl font-extrabold tracking-tight text-bsr-green sm:text-3xl">
                  Explore by <span className="text-bsr-red">Category</span>
                </h2>
                <span className="section-heading-line" />
              </div>
              <p className="mt-2 text-sm text-bsr-muted">
                Browse residential plots, flats, independent houses, luxury villas, and farmlands in {settings.businessLocation}
              </p>
            </ScrollReveal>

            <StaggerGrid className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
              {categories.map((cat) => (
                <StaggerItem key={cat.id}>
                  <Link
                    href={`/${cat.slug}`}
                    className="group relative block overflow-hidden rounded-2xl bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover"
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
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        );

      case "activities":
        return (
          <section key="activities" className="bg-bsr-bg py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <ScrollReveal className="text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
                  {settings.businessLocation}
                </p>
                <div className="section-heading-wrap mt-1">
                  <span className="section-heading-line" />
                  <h2 className="text-2xl font-extrabold tracking-tight text-bsr-green sm:text-3xl">
                    Our Core <span className="text-bsr-red">Business Activities</span>
                  </h2>
                  <span className="section-heading-line" />
                </div>
                <p className="mx-auto mt-2 max-w-2xl text-sm text-bsr-muted">
                  Building Dreams, Creating Communities, Developing Futures — from well-planned residential layouts to modern homes and luxury villas.
                </p>
              </ScrollReveal>

              <StaggerGrid className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {settings.coreActivities.map((act) => (
                  <StaggerItem key={act.title}>
                    <div className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-bsr-green/40 hover:shadow-card-hover">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green transition-colors duration-300 group-hover:bg-bsr-green group-hover:text-white">
                        <DynamicIcon name={act.icon} className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-bsr-dark group-hover:text-bsr-green">
                        {act.title}
                      </h3>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-bsr-muted sm:text-sm">
                        {act.description}
                      </p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>

              <ScrollReveal className="mt-8 text-center" delay={0.1}>
                <Link href="/about" className="btn-bsr-outline">
                  Read Full Company Profile
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </ScrollReveal>
            </div>
          </section>
        );

      case "featured":
        return (
          <section key="featured" className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <ScrollReveal className="text-center">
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
              </ScrollReveal>

              {featuredProperties.length === 0 ? (
                <p className="mt-8 text-center text-sm text-bsr-muted">
                  No featured properties are currently published. Mark properties as Featured in the Admin Panel.
                </p>
              ) : (
                <StaggerGrid className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredProperties.map((prop) => (
                    <StaggerItem key={prop.id}>
                      <PropertyCard
                        property={prop}
                        initialSaved={savedIds.includes(prop.id)}
                      />
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              )}

              <ScrollReveal className="mt-9 text-center" delay={0.1}>
                <Link href="/properties" className="btn-bsr-red px-7 py-3">
                  View All Properties
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </ScrollReveal>
            </div>
          </section>
        );

      case "latest":
        return (
          <section key="latest" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <ScrollReveal className="flex flex-wrap items-end justify-between gap-4">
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
            </ScrollReveal>

            <StaggerGrid className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestProperties.map((prop) => (
                <StaggerItem key={prop.id}>
                  <PropertyCard
                    property={prop}
                    initialSaved={savedIds.includes(prop.id)}
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        );

      case "projects":
        return (
          <section key="projects" className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <ScrollReveal className="text-center">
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
              </ScrollReveal>

              <StaggerGrid className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((proj) => (
                  <StaggerItem key={proj.id}>
                    <article
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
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
                  </StaggerItem>
                ))}
              </StaggerGrid>

              <ScrollReveal className="mt-8 text-center" delay={0.1}>
                <Link href="/projects" className="btn-bsr-green px-7 py-3">
                  Explore All Projects
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </ScrollReveal>
            </div>
          </section>
        );

      case "services":
        return (
          <section key="services" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <ScrollReveal className="text-center">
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
            </ScrollReveal>

            <StaggerGrid className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => (
                <StaggerItem key={svc.id}>
                  <Link
                    href={`/services/${svc.slug}`}
                    className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-bsr-green/40 hover:shadow-card-hover"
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
                </StaggerItem>
              ))}
            </StaggerGrid>

            <ScrollReveal className="mt-8 text-center" delay={0.1}>
              <Link href="/services" className="btn-bsr-outline">
                View All Services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </ScrollReveal>
          </section>
        );

      case "whyChoose":
        return (
          <section key="whyChoose" className="bg-bsr-green py-16 text-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <ScrollReveal className="mx-auto max-w-2xl text-center">
                <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-bsr-orange">
                  {settings.businessLocation}
                </span>
                <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  Why Choose BSR Developers
                </h2>
                <p className="mt-2 text-sm text-emerald-100/85">
                  Transparent dealings, strategic project locations, and quality development across residential layouts, apartments, independent houses, and villas.
                </p>
              </ScrollReveal>

              <StaggerGrid className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {settings.whyChooseUs.map((item) => (
                  <StaggerItem key={item.title}>
                    <div
                      className="h-full rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm transition hover:bg-white/10"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bsr-orange/20 text-bsr-orange">
                        <DynamicIcon name={item.icon} className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-emerald-100/80">
                        {item.description}
                      </p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </div>
          </section>
        );

      case "gallery":
        return (
          <section key="gallery" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <ScrollReveal className="flex flex-wrap items-end justify-between gap-4">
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
            </ScrollReveal>

            <StaggerGrid className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-4" stagger={0.04}>
              {galleryItems.map((item) => (
                <StaggerItem key={item.id}>
                  <Link
                    href="/gallery"
                    className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-slate-200 shadow-sm"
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
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        );

      case "testimonials":
        return (
          <section key="testimonials" className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <ScrollReveal className="text-center">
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
              </ScrollReveal>

              <StaggerGrid className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {testimonials.map((t) => (
                  <StaggerItem key={t.id}>
                    <div
                      className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-bsr-bg p-6 shadow-sm"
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
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </div>
          </section>
        );

      case "siteVisit":
        return (
          <section key="siteVisit" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <ScrollReveal variant="scale-in">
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
                      Walk the location in {settings.businessLocation}, inspect internal roads, floor plans, and surroundings firsthand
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
            </ScrollReveal>
          </section>
        );

      case "contact":
        return (
          <section key="contact" className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <ScrollReveal>
                  <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
                    Connect With Our Office • {settings.businessLocation}
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-bsr-green sm:text-3xl">
                    Get in Touch with <span className="text-bsr-red">{settings.companyName}</span>
                  </h2>
                  <p className="mt-2 text-sm text-bsr-muted">
                    {settings.closingStatement} Reach our office for property brochures, availability details, site visits, or buying assistance.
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

                    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-bsr-bg p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white">
                        <User className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-bsr-muted">Proprietor / Owner</p>
                        <p className="text-sm font-bold text-bsr-dark">{settings.ownerName}</p>
                        <p className="text-[11px] text-bsr-muted">{settings.businessCategory}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-bsr-bg p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bsr-green-soft text-bsr-green">
                        <BadgeCheck className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-bsr-muted">GST Registration</p>
                        <p className="text-sm font-bold tracking-wide text-bsr-dark">
                          {settings.gstNumber}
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
                </ScrollReveal>

                {/* Google Maps Embed */}
                <ScrollReveal variant="scale-in" delay={0.1}>
                  <div className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                    {mapEmbed ? (
                      <iframe
                        src={mapEmbed}
                        title="BSR Developers Office Location Map"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-[340px] w-full lg:h-full lg:min-h-[420px]"
                      />
                    ) : (
                      <div className="flex h-[320px] items-center justify-center p-6 text-center text-sm text-bsr-muted">
                        Configure Google Maps Embed URL in Admin Dashboard -&gt; Settings.
                      </div>
                    )}
                  </div>
                </ScrollReveal>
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
