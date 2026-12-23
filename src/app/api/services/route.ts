import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";
import { serviceSchema } from "@/lib/validators";
import { slugify } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    const all = new URL(req.url).searchParams.get("all") === "true";
    const items = await prisma.service.findMany({
      where: all ? {} : { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/services]", error);
    return NextResponse.json({ error: "Failed to load services." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi("services.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let slug = slugify(d.slug || d.title);
    const conflict = await prisma.service.findUnique({ where: { slug } });
    if (conflict) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const created = await prisma.service.create({
      data: {
        title: d.title,
        slug,
        shortDescription: d.shortDescription,
        fullDescription: d.fullDescription,
        features: d.features as object,
        imageUrl: d.imageUrl || null,
        icon: d.icon,
        sortOrder: d.sortOrder,
        isActive: d.isActive,
        isFeatured: d.isFeatured,
        seoTitle: d.seoTitle || `${d.title} | BSR Developers`,
        seoDescription: d.seoDescription || d.shortDescription,
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "CREATE_SERVICE",
      entityType: "Service",
      entityId: created.id,
      details: { title: created.title },
      req,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/services]", error);
    return NextResponse.json({ error: "Failed to create service." }, { status: 500 });
  }
}
