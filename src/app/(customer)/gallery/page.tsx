import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { DEMO_GALLERY, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { GalleryClient } from "@/components/GalleryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery — Ventures, Apartments, Villas, Farmlands & Construction",
  description:
    "Explore project photographs, site progress snapshots, and video tours from BSR Developers.",
};

export default async function GalleryPage() {
  const items = hasLiveDatabaseConfig()
    ? await prisma.galleryItem
        .findMany({
          where: { isPublished: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        })
        .catch(() => DEMO_GALLERY)
    : DEMO_GALLERY;

  return (
    <div className="bg-bsr-bg pb-16">
      <section className="bg-bsr-green py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
            Visual Portfolio
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            BSR Developers Gallery
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
            Browse photographs and videos across residential ventures, apartments, villas, farmlands,
            construction milestones, and events.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <GalleryClient items={items} />
      </section>
    </div>
  );
}
