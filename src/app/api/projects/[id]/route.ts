import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";
import { projectSchema } from "@/lib/validators";
import { slugify } from "@/lib/format";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("projects.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Project not found." }, { status: 404 });

    const body = await req.json();

    if (body._quickAction) {
      const updated = await prisma.project.update({
        where: { id },
        data: {
          ...(body.status ? { status: body.status } : {}),
          ...(body.progressPercentage !== undefined
            ? { progressPercentage: Number(body.progressPercentage) }
            : {}),
          ...(typeof body.isPublished === "boolean" ? { isPublished: body.isPublished } : {}),
          ...(typeof body.isArchived === "boolean" ? { isArchived: body.isArchived } : {}),
          ...(typeof body.isFeatured === "boolean" ? { isFeatured: body.isFeatured } : {}),
        },
      });
      await logAdminAudit({
        admin: auth.admin,
        action: "QUICK_UPDATE_PROJECT",
        entityType: "Project",
        entityId: id,
        details: body,
        req,
      });
      return NextResponse.json({ item: updated });
    }

    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    let slug = slugify(data.slug || data.name) || existing.slug;
    if (slug !== existing.slug) {
      const conflict = await prisma.project.findUnique({ where: { slug } });
      if (conflict && conflict.id !== id) slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const updated = await prisma.project.update({
      where: { id },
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
      action: "UPDATE_PROJECT",
      entityType: "Project",
      entityId: id,
      details: { name: updated.name, status: updated.status },
      req,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[PATCH /api/projects/[id]]", error);
    return NextResponse.json({ error: "Failed to update project." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("projects.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    await prisma.project.delete({ where: { id } });

    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_PROJECT",
      entityType: "Project",
      entityId: id,
      req,
    });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/projects/[id]]", error);
    return NextResponse.json({ error: "Failed to delete project." }, { status: 500 });
  }
}
