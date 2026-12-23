import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin, logAdminAudit, requireAdminApi } from "@/lib/auth";
import { propertySchema } from "@/lib/validators";
import { slugify } from "@/lib/format";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const admin = await getCurrentAdmin();

    const property = await prisma.property.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        category: true,
        project: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        amenities: { include: { amenity: true } },
      },
    });

    if (!property) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    if ((!property.isPublished || property.isArchived) && !admin) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    if (!admin) {
      await prisma.property
        .update({ where: { id: property.id }, data: { viewCount: { increment: 1 } } })
        .catch(() => {});
    }

    return NextResponse.json({ item: property });
  } catch (error) {
    console.error("[GET /api/properties/[id]]", error);
    return NextResponse.json({ error: "Failed to load property." }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("properties.manage");
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    const body = await req.json();

    // Support quick toggles (publish, feature, archive, status, availableUnits) cleanly
    if (body._quickAction) {
      const updateData: Record<string, unknown> = {};
      if (typeof body.isPublished === "boolean") updateData.isPublished = body.isPublished;
      if (typeof body.isFeatured === "boolean") updateData.isFeatured = body.isFeatured;
      if (typeof body.isArchived === "boolean") updateData.isArchived = body.isArchived;
      if (body.status) updateData.status = body.status;
      if (typeof body.availableUnits === "number") updateData.availableUnits = body.availableUnits;

      const updated = await prisma.property.update({
        where: { id },
        data: updateData,
        include: { category: true, images: true },
      });

      await logAdminAudit({
        admin: auth.admin,
        action: `QUICK_UPDATE_PROPERTY_${String(body._quickAction).toUpperCase()}`,
        entityType: "Property",
        entityId: id,
        details: updateData,
        req,
      });

      return NextResponse.json({ item: updated });
    }

    const parsed = propertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const effectivePrice =
      data.discountedPrice && data.discountedPrice > 0 && (!data.price || data.price <= 0)
        ? data.discountedPrice
        : data.price;

    let nextSlug = slugify(data.slug || data.title) || existing.slug;
    if (nextSlug !== existing.slug) {
      const conflict = await prisma.property.findUnique({ where: { slug: nextSlug } });
      if (conflict && conflict.id !== id) {
        nextSlug = `${nextSlug}-${Date.now().toString().slice(-4)}`;
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(body.images)) {
        await tx.propertyImage.deleteMany({ where: { propertyId: id } });
      }
      if (Array.isArray(body.amenityIds)) {
        await tx.propertyAmenity.deleteMany({ where: { propertyId: id } });
      }

      return tx.property.update({
        where: { id },
        data: {
          title: data.title,
          slug: nextSlug,
          categoryId: data.categoryId,
          projectId: data.projectId || null,
          projectName: data.projectName || null,
          location: data.location,
          fullAddress: data.fullAddress || null,
          mapUrl: data.mapUrl || null,
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
          price: effectivePrice,
          originalPrice: data.originalPrice ?? null,
          discountedPrice: data.discountedPrice ?? null,
          pricingMode: data.pricingMode,
          isNegotiable: data.isNegotiable,
          priceOnRequest: data.priceOnRequest,
          specialOfferLabel: data.specialOfferLabel || null,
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
          customVariations: (data.customVariations ?? []) as object,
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
          ...(Array.isArray(body.images)
            ? {
                images: {
                  create: (data.images || []).map((img, idx) => ({
                    url: img.url,
                    alt: img.alt || data.title,
                    caption: img.caption || null,
                    isPrimary: img.isPrimary ?? idx === 0,
                    sortOrder: img.sortOrder ?? idx,
                  })),
                },
              }
            : {}),
          ...(Array.isArray(body.amenityIds)
            ? {
                amenities: {
                  create: (data.amenityIds || []).map((amenityId) => ({ amenityId })),
                },
              }
            : {}),
        },
        include: {
          category: true,
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
          amenities: { include: { amenity: true } },
        },
      });
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "UPDATE_PROPERTY",
      entityType: "Property",
      entityId: id,
      details: { title: updated.title, status: updated.status },
      req,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[PATCH /api/properties/[id]]", error);
    return NextResponse.json({ error: "Failed to update property." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("properties.delete");
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    await prisma.property.delete({ where: { id } });

    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_PROPERTY",
      entityType: "Property",
      entityId: id,
      details: { title: existing.title },
      req,
    });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/properties/[id]]", error);
    return NextResponse.json({ error: "Failed to delete property." }, { status: 500 });
  }
}
