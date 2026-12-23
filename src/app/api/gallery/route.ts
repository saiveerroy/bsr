import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";
import { gallerySchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all") === "true";
    const category = searchParams.get("category")?.trim() || "";

    const where: Record<string, unknown> = {};
    if (!all) where.isPublished = true;
    if (category && category !== "ALL") where.category = category;

    const items = await prisma.galleryItem.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/gallery]", error);
    return NextResponse.json({ error: "Failed to load gallery." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi("gallery.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const parsed = gallerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.galleryItem.create({
      data: {
        title: d.title,
        description: d.description || null,
        category: d.category,
        mediaType: d.mediaType,
        url: d.url,
        thumbnailUrl: d.thumbnailUrl || null,
        projectName: d.projectName || null,
        location: d.location || null,
        sortOrder: d.sortOrder,
        isPublished: d.isPublished,
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "CREATE_GALLERY_ITEM",
      entityType: "GalleryItem",
      entityId: created.id,
      details: { title: created.title },
      req,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/gallery]", error);
    return NextResponse.json({ error: "Failed to add gallery media." }, { status: 500 });
  }
}
