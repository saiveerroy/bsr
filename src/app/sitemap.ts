import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { hasLiveDatabaseConfig } from "@/lib/demo-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/properties",
    "/plots",
    "/flats",
    "/houses",
    "/villas",
    "/farmlands",
    "/projects",
    "/about",
    "/services",
    "/gallery",
    "/enquiry",
    "/site-visit",
    "/contact",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  if (!hasLiveDatabaseConfig()) {
    return staticRoutes;
  }

  try {
    const [properties, projects, services] = await Promise.all([
      prisma.property.findMany({
        where: { isPublished: true, isArchived: false },
        select: { slug: true, updatedAt: true },
      }),
      prisma.project.findMany({
        where: { isPublished: true, isArchived: false },
        select: { slug: true, updatedAt: true },
      }),
      prisma.service.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    return [
      ...staticRoutes,
      ...properties.map((p) => ({
        url: `${baseUrl}/properties/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "daily" as const,
        priority: 0.9,
      })),
      ...projects.map((p) => ({
        url: `${baseUrl}/projects/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...services.map((s) => ({
        url: `${baseUrl}/services/${s.slug}`,
        lastModified: s.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
