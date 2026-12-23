import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("services.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    const body = await req.json();

    const updated = await prisma.service.update({
      where: { id },
      data: {
        ...(body.title ? { title: body.title } : {}),
        ...(body.slug ? { slug: slugify(body.slug) } : {}),
        ...(body.shortDescription !== undefined ? { shortDescription: body.shortDescription } : {}),
        ...(body.fullDescription !== undefined ? { fullDescription: body.fullDescription } : {}),
        ...(Array.isArray(body.features) ? { features: body.features } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl || null } : {}),
        ...(body.icon ? { icon: body.icon } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
        ...(typeof body.isFeatured === "boolean" ? { isFeatured: body.isFeatured } : {}),
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "UPDATE_SERVICE",
      entityType: "Service",
      entityId: id,
      req,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[PATCH /api/services/[id]]", error);
    return NextResponse.json({ error: "Failed to update service." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("services.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    await prisma.service.delete({ where: { id } });
    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_SERVICE",
      entityType: "Service",
      entityId: id,
      req,
    });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/services/[id]]", error);
    return NextResponse.json({ error: "Failed to delete service." }, { status: 500 });
  }
}
