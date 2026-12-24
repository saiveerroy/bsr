import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Download, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { DEMO_PROJECTS, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { formatDate, humanizeEnum, statusBadgeStyle } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Projects — Upcoming, Ongoing & Completed",
  description:
    "Explore BSR Developers' upcoming, ongoing, and completed residential ventures, villas, apartments, and farmland developments.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeTab = status?.toUpperCase() || "ALL";

  const allProjects = hasLiveDatabaseConfig()
    ? await prisma.project
        .findMany({
          where: { isPublished: true, isArchived: false },
          include: { _count: { select: { properties: true } } },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        })
        .catch(() => DEMO_PROJECTS)
    : DEMO_PROJECTS;

  const filtered =
    activeTab === "ALL"
      ? allProjects
      : allProjects.filter((p) => p.status === activeTab);

  const tabs = [
    { key: "ALL", label: "All Projects", count: allProjects.length },
    {
      key: "ONGOING",
      label: "Ongoing Projects",
      count: allProjects.filter((p) => p.status === "ONGOING").length,
    },
    {
      key: "COMPLETED",
      label: "Completed Projects",
      count: allProjects.filter((p) => p.status === "COMPLETED").length,
    },
    {
      key: "UPCOMING",
      label: "Upcoming Projects",
      count: allProjects.filter((p) => p.status === "UPCOMING").length,
    },
  ];

  return (
    <div>
      <section className="bg-bsr-green py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
            Developments Portfolio
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Our Projects</h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
            Track live development progress across BSR Developers&apos; upcoming, ongoing, and completed projects.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Link
                key={tab.key}
                href={tab.key === "ALL" ? "/projects" : `/projects?status=${tab.key}`}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition ${
                  active
                    ? "bg-bsr-green text-white shadow-sm"
                    : "border border-slate-200 bg-white text-bsr-dark hover:border-bsr-green hover:text-bsr-green"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active ? "bg-white/20 text-white" : "bg-bsr-bg text-bsr-muted"
                  }`}
                >
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Projects Grid */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-bsr-muted">
            No projects found under this status right now.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((proj) => {
              const amenities = Array.isArray(proj.amenities)
                ? (proj.amenities as string[]).slice(0, 4)
                : [];
              return (
                <article
                  key={proj.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:shadow-card-hover"
                >
                  <Link
                    href={`/projects/${proj.slug}`}
                    className="relative h-56 overflow-hidden bg-slate-100"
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
                    <span className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
                      {proj.category}
                    </span>
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="mt-1 text-xl font-bold text-bsr-dark group-hover:text-bsr-green"
                    >
                      {proj.name}
                    </Link>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-bsr-muted">
                      <MapPin className="h-3.5 w-3.5 text-bsr-red" />
                      {proj.location}
                    </p>
                    <p className="mt-3 line-clamp-3 text-sm text-slate-600">{proj.description}</p>

                    <div className="mt-4">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-bsr-muted">Construction / Layout Progress</span>
                        <span className="text-bsr-green">{proj.progressPercentage}%</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-bsr-green"
                          style={{ width: `${proj.progressPercentage}%` }}
                        />
                      </div>
                    </div>

                    {proj.expectedCompletionDate && (
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-bsr-muted">
                        <Calendar className="h-3.5 w-3.5 text-bsr-green" />
                        Target Completion: {formatDate(proj.expectedCompletionDate)}
                      </p>
                    )}

                    {amenities.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {amenities.map((a) => (
                          <span
                            key={a}
                            className="rounded-md bg-bsr-bg px-2 py-0.5 text-[11px] font-medium text-bsr-dark"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                      <Link
                        href={`/projects/${proj.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-bsr-green hover:text-bsr-red"
                      >
                        View Project <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <div className="flex items-center gap-2">
                        {proj.brochureUrl && (
                          <a
                            href={proj.brochureUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-slate-200 p-1.5 text-bsr-dark hover:border-bsr-green hover:text-bsr-green"
                            title="Download Brochure"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <Link
                          href={`/enquiry?category=${encodeURIComponent(proj.category)}&location=${encodeURIComponent(proj.location)}`}
                          className="btn-bsr-red px-3.5 py-1.5 text-xs"
                        >
                          Enquire
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
