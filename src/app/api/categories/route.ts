import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";
import { DEMO_CATEGORIES, hasLiveDatabaseConfig } from "@/lib/demo-data";
import { slugify } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    if (!hasLiveDatabaseConfig()) {
      return NextResponse.json({ items: DEMO_CATEGORIES });
    }
    const includeInactive = new URL(req.url).searchParams.get("all") === "true";
    const items = await prisma.propertyCategory.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: {
        _count: {
          select: {
            properties: {
              where: { isPublished: true, isArchived: false },
            },
          },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/categories]", error);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi("categories.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Category name is required." }, { status: 400 });

    const slug = slugify(body.slug || name);
    const created = await prisma.propertyCategory.create({
      data: {
        name,
        slug,
        description: body.description || null,
        icon: body.icon || "Building2",
        coverImage: body.coverImage || null,
        accentColor: body.accentColor || "#C90000",
        sortOrder: Number(body.sortOrder || 0),
        isActive: body.isActive !== false,
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "CREATE_CATEGORY",
      entityType: "PropertyCategory",
      entityId: created.id,
      details: { name: created.name },
      req,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/categories]", error);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
