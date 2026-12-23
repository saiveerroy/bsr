import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";
import { projectSchema } from "@/lib/validators";
import { slugify } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const isAdmin = searchParams.get("admin") === "true";
    const status = searchParams.get("status")?.trim() || "";

    if (isAdmin) {
      const auth = await requireAdminApi("projects.view");
      if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const where: Record<string, unknown> = {};
    if (!isAdmin) {
      where.isPublished = true;
      where.isArchived = false;
    }
    if (status) where.status = status;

    const items = await prisma.project.findMany({
      where,
      include: {
        _count: { select: { properties: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/projects]", error);
    return NextResponse.json({ error: "Failed to load projects." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi("projects.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    let slug = slugify(data.slug || data.name) || `project-${Date.now()}`;
    const conflict = await prisma.project.findUnique({ where: { slug } });
    if (conflict) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const created = await prisma.project.create({
      data: {
        name: data.name,
        slug,
        category: data.category,
        location: data.location,
        fullAddress: data.fullAddress || null,
        description: data.description,
        startDate: data.startDate ? new Date(data.startDate) : null,
        expectedCompletionDate: data.expectedCompletionDate
          ? new Date(data.expectedCompletionDate)
          : null,
        status: data.status,
        progressPercentage: data.progressPercentage,
        bannerImage: data.bannerImage || null,
        galleryImages: data.galleryImages as object,
        amenities: data.amenities as object,
        brochureUrl: data.brochureUrl || null,
        mapUrl: data.mapUrl || null,
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
        isArchived: data.isArchived,
        seoTitle: data.seoTitle || `${data.name} | BSR Developers`,
        seoDescription: data.seoDescription || data.description.slice(0, 155),
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "CREATE_PROJECT",
      entityType: "Project",
      entityId: created.id,
      details: { name: created.name, status: created.status },
      req,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/projects]", error);
    return NextResponse.json({ error: "Failed to create project." }, { status: 500 });
  }
}
