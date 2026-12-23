import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("categories.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    const body = await req.json();
    const updated = await prisma.propertyCategory.update({
      where: { id },
      data: {
        ...(body.name ? { name: String(body.name).trim() } : {}),
        ...(body.slug ? { slug: slugify(body.slug) } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.icon ? { icon: body.icon } : {}),
        ...(body.coverImage !== undefined ? { coverImage: body.coverImage } : {}),
        ...(body.accentColor ? { accentColor: body.accentColor } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "UPDATE_CATEGORY",
      entityType: "PropertyCategory",
      entityId: id,
      details: { name: updated.name },
      req,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[PATCH /api/categories/[id]]", error);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("categories.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    const count = await prisma.property.count({ where: { categoryId: id } });
    if (count > 0) {
      return NextResponse.json(
        { error: "Cannot delete a category that still has properties assigned. Reassign or archive them first." },
        { status: 400 }
      );
    }

    await prisma.propertyCategory.delete({ where: { id } });
    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_CATEGORY",
      entityType: "PropertyCategory",
      entityId: id,
      req,
    });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/categories/[id]]", error);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
