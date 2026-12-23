import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin, getCurrentCustomer, logAdminAudit, requireAdminApi } from "@/lib/auth";
import { propertySchema } from "@/lib/validators";
import { slugify } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const isAdminQuery = searchParams.get("admin") === "true";

    if (isAdminQuery) {
      const auth = await requireAdminApi("properties.view");
      if (auth.error) {
        return NextResponse.json({ error: auth.error }, { status: auth.status });
      }
    }

    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const location = searchParams.get("location")?.trim() || "";
    const minBudget = Number(searchParams.get("minBudget") || 0);
    const maxBudget = Number(searchParams.get("maxBudget") || 0);
    const minArea = Number(searchParams.get("minArea") || 0);
    const maxArea = Number(searchParams.get("maxArea") || 0);
    const status = searchParams.get("status")?.trim() || "";
    const featured = searchParams.get("featured");
    const amenitiesParam = searchParams.get("amenities")?.trim() || "";
    const includeArchived = isAdminQuery && searchParams.get("archived") === "true";
    const sort = searchParams.get("sort") || "latest";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));

    const where: Prisma.PropertyWhereInput = {};

    if (!isAdminQuery) {
      where.isPublished = true;
      where.isArchived = false;
    } else if (!includeArchived) {
      where.isArchived = false;
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
        { projectName: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    if (category) {
      where.category = {
        OR: [
          { slug: { equals: category.toLowerCase(), mode: "insensitive" } },
          { name: { equals: category, mode: "insensitive" } },
          { id: category },
        ],
      };
    }

    if (location) {
      where.location = { contains: location, mode: "insensitive" };
    }

    if (minBudget > 0 || maxBudget > 0) {
      where.price = {};
      if (minBudget > 0) where.price.gte = minBudget;
      if (maxBudget > 0) where.price.lte = maxBudget;
    }

    if (minArea > 0 || maxArea > 0) {
      where.area = {};
      if (minArea > 0) where.area.gte = minArea;
      if (maxArea > 0) where.area.lte = maxArea;
    }

    if (status && ["AVAILABLE", "SOLD", "RESERVED", "UNDER_CONSTRUCTION", "UPCOMING"].includes(status)) {
      where.status = status as Prisma.EnumPropertyStatusFilter["equals"];
    }

    if (featured === "true") {
      where.isFeatured = true;
    }

    if (amenitiesParam) {
      const names = amenitiesParam.split(",").map((s) => s.trim()).filter(Boolean);
      if (names.length > 0) {
        where.amenities = {
          some: {
            amenity: {
              OR: [{ name: { in: names } }, { id: { in: names } }],
            },
          },
        };
      }
    }

    let orderBy: Prisma.PropertyOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "price_asc") orderBy = { price: "asc" };
    if (sort === "price_desc") orderBy = { price: "desc" };

    const [items, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          category: true,
          project: { select: { id: true, name: true, slug: true, status: true } },
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
          amenities: { include: { amenity: true } },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);

    // Save customer search history unobtrusively when filtering on public site
    if (!isAdminQuery && (q || category || location || minBudget > 0 || maxBudget > 0)) {
      const customer = await getCurrentCustomer().catch(() => null);
      if (customer) {
        prisma.searchHistory
          .create({
            data: {
              userId: customer.id,
              query: q || null,
              category: category || null,
              location: location || null,
              minBudget: minBudget > 0 ? minBudget : null,
              maxBudget: maxBudget > 0 ? maxBudget : null,
            },
          })
          .catch(() => {});
      }
    }

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("[GET /api/properties]", error);
    return NextResponse.json({ error: "Failed to load properties." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi("properties.manage");
    if (!auth.admin) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const parsed = propertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = slugify(data.slug || data.title);
    let uniqueSlug = baseSlug || `property-${Date.now()}`;
    const existingSlug = await prisma.property.findUnique({ where: { slug: uniqueSlug } });
    if (existingSlug) {
      uniqueSlug = `${uniqueSlug}-${Date.now().toString().slice(-4)}`;
    }

    const created = await prisma.property.create({
      data: {
        title: data.title,
        slug: uniqueSlug,
        categoryId: data.categoryId,
        projectId: data.projectId || null,
        projectName: data.projectName || null,
        location: data.location,
        fullAddress: data.fullAddress || null,
        mapUrl: data.mapUrl || null,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        price: data.price,
        priceUnit: data.priceUnit,
        area: data.area,
        areaUnit: data.areaUnit,
        facing: data.facing || null,
        bedrooms: data.bedrooms ?? null,
        bathrooms: data.bathrooms ?? null,
        floors: data.floors ?? null,
        parking: data.parking || null,
        availableUnits: data.availableUnits ?? 1,
        totalUnits: data.totalUnits ?? null,
        possessionDate: data.possessionDate || null,
        constructionStatus: data.constructionStatus || null,
        approvalDetails: data.approvalDetails || null,
        reraNumber: data.reraNumber || null,
        overview: data.overview || null,
        description: data.description,
        specifications: (data.specifications ?? []) as object,
        nearbyLandmarks: (data.nearbyLandmarks ?? []) as object,
        categoryDetails: (data.categoryDetails ?? {}) as object,
        videoUrl: data.videoUrl || null,
        brochureUrl: data.brochureUrl || null,
        floorPlanUrl: data.floorPlanUrl || null,
        layoutPlanUrl: data.layoutPlanUrl || null,
        status: data.status,
        isPublished: data.isPublished,
        isFeatured: data.isFeatured,
        isArchived: data.isArchived,
        seoTitle: data.seoTitle || `${data.title} | BSR Developers`,
        seoDescription: data.seoDescription || data.overview || data.description.slice(0, 155),
        createdById: auth.admin.id,
        images: {
          create: (data.images || []).map((img, idx) => ({
            url: img.url,
            alt: img.alt || data.title,
            caption: img.caption || null,
            isPrimary: img.isPrimary ?? idx === 0,
            sortOrder: img.sortOrder ?? idx,
          })),
        },
        amenities: {
          create: (data.amenityIds || []).map((amenityId) => ({ amenityId })),
        },
      },
      include: {
        category: true,
        images: true,
        amenities: { include: { amenity: true } },
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "CREATE_PROPERTY",
      entityType: "Property",
      entityId: created.id,
      details: { title: created.title, slug: created.slug },
      req,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/properties]", error);
    return NextResponse.json({ error: "Failed to create property." }, { status: 500 });
  }
}
