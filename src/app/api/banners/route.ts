import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";
import { bannerSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  try {
    const all = new URL(req.url).searchParams.get("all") === "true";
    const items = await prisma.banner.findMany({
      where: all ? {} : { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/banners]", error);
    return NextResponse.json({ error: "Failed to load banners." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi("banners.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const parsed = bannerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.banner.create({
      data: {
        title: d.title,
        highlightText: d.highlightText || null,
        subtitle: d.subtitle || null,
        badgeItems: d.badgeItems as object,
        ctaText: d.ctaText || null,
        ctaLink: d.ctaLink || null,
        secondaryCtaText: d.secondaryCtaText || null,
        secondaryCtaLink: d.secondaryCtaLink || null,
        imageUrl: d.imageUrl,
        placement: d.placement,
        isActive: d.isActive,
        sortOrder: d.sortOrder,
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "CREATE_BANNER",
      entityType: "Banner",
      entityId: created.id,
      details: { title: created.title },
      req,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/banners]", error);
    return NextResponse.json({ error: "Failed to create banner." }, { status: 500 });
  }
}
