import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("gallery.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
    const { id } = await context.params;
    const body = await req.json();

    const updated = await prisma.galleryItem.update({
      where: { id },
      data: {
        ...(body.title ? { title: body.title } : {}),
        ...(body.description !== undefined ? { description: body.description || null } : {}),
        ...(body.category ? { category: body.category } : {}),
        ...(body.mediaType ? { mediaType: body.mediaType } : {}),
        ...(body.url ? { url: body.url } : {}),
        ...(body.thumbnailUrl !== undefined ? { thumbnailUrl: body.thumbnailUrl || null } : {}),
        ...(body.projectName !== undefined ? { projectName: body.projectName || null } : {}),
        ...(body.location !== undefined ? { location: body.location || null } : {}),
        ...(typeof body.isPublished === "boolean" ? { isPublished: body.isPublished } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "UPDATE_GALLERY_ITEM",
      entityType: "GalleryItem",
      entityId: id,
      req,
    });
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[PATCH /api/gallery/[id]]", error);
    return NextResponse.json({ error: "Failed to update gallery item." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("gallery.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
    const { id } = await context.params;
    await prisma.galleryItem.delete({ where: { id } });
    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_GALLERY_ITEM",
      entityType: "GalleryItem",
      entityId: id,
      req,
    });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/gallery/[id]]", error);
    return NextResponse.json({ error: "Failed to delete gallery item." }, { status: 500 });
  }
}
