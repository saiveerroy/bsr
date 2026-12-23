import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Calendar, CheckCircle2, Download, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { DEMO_PROJECTS, DEMO_PROPERTIES, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { PropertyCard } from "@/components/PropertyCard";
import { EnquiryForm } from "@/components/EnquiryForm";
import { formatDate, humanizeEnum, statusBadgeStyle } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fallbackProject = () => {
    const found = DEMO_PROJECTS.find((p) => p.slug === slug);
    if (!found) return null;
    return {
      ...found,
      properties: DEMO_PROPERTIES.filter((prop) => prop.projectId === found.id),
    };
  };

  const project = hasLiveDatabaseConfig()
    ? await prisma.project
        .findUnique({
          where: { slug },
          include: {
            properties: {
              where: { isPublished: true, isArchived: false },
              include: {
                category: true,
                images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
              },
            },
          },
        })
        .catch(() => fallbackProject())
    : fallbackProject();

  if (!project || !project.isPublished || project.isArchived) {
    notFound();
  }

  const gallery = Array.isArray(project.galleryImages)
    ? (project.galleryImages as string[])
    : [];
  const amenities = Array.isArray(project.amenities)
    ? (project.amenities as string[])
    : [];

  return (
    <div className="bg-bsr-bg pb-16">
      {/* Banner */}
      <section className="relative h-72 overflow-hidden bg-bsr-green sm:h-96">
        <Image
          src={project.bannerImage || "/images/project-clubhouse.jpg"}
          alt={project.name}
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-8 text-white sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-3 py-0.5 text-xs font-bold ${statusBadgeStyle(
                project.status
              )}`}
            >
              {humanizeEnum(project.status)}
            </span>
            <span className="rounded-full bg-bsr-orange px-3 py-0.5 text-xs font-bold text-white">
              {project.category}
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{project.name}</h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-emerald-100">
            <MapPin className="h-4 w-4 text-bsr-orange" />
            {project.fullAddress || project.location}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-bsr-green">Project Overview</h2>
                {project.brochureUrl && (
                  <a
                    href={project.brochureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-bsr-green py-2 text-xs"
                  >
                    <Download className="h-4 w-4" /> Download Brochure
                  </a>
                )}
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {project.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-bsr-bg p-4 sm:grid-cols-3">
                <div>
                  <span className="text-xs text-bsr-muted">Development Progress</span>
                  <p className="mt-1 text-lg font-extrabold text-bsr-green">
                    {project.progressPercentage}%
                  </p>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-bsr-green"
                      style={{ width: `${project.progressPercentage}%` }}
                    />
                  </div>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-xs text-bsr-muted">
                    <Calendar className="h-3.5 w-3.5" /> Start Date
                  </span>
                  <p className="mt-1 text-sm font-bold text-bsr-dark">
                    {formatDate(project.startDate)}
                  </p>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-xs text-bsr-muted">
                    <Calendar className="h-3.5 w-3.5" /> Expected Completion
                  </span>
                  <p className="mt-1 text-sm font-bold text-bsr-dark">
                    {formatDate(project.expectedCompletionDate)}
                  </p>
                </div>
              </div>
            </div>

            {amenities.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">Project Amenities</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {amenities.map((a) => (
                    <div
                      key={a}
                      className="flex items-center gap-2 rounded-xl bg-bsr-bg px-3.5 py-2.5 text-sm font-medium text-bsr-dark"
                    >
                      <CheckCircle2 className="h-4 w-4 text-bsr-green" />
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {gallery.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">Project Gallery</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {gallery.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-100"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${project.name} photo ${idx + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <h3 className="text-base font-bold text-bsr-green">Enquire About {project.name}</h3>
              <p className="mb-4 mt-1 text-xs text-bsr-muted">
                Request layout plans, pricing details, or schedule a guided project walkthrough.
              </p>
              <EnquiryForm
                compact
                defaultPropertyName={project.name}
                defaultCategory={project.category}
                defaultLocation={project.location}
                source="PROJECT_DETAIL"
              />
            </div>
          </aside>
        </div>

        {/* Linked Available Properties in This Project */}
        {project.properties.length > 0 && (
          <section className="mt-14">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-bsr-green">
                Available Units in <span className="text-bsr-red">{project.name}</span>
              </h2>
              <Link href="/properties" className="text-sm font-bold text-bsr-green hover:underline">
                View All Properties →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {project.properties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
