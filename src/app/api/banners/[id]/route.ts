import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("banners.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    const body = await req.json();

    const updated = await prisma.banner.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.highlightText !== undefined ? { highlightText: body.highlightText || null } : {}),
        ...(body.subtitle !== undefined ? { subtitle: body.subtitle || null } : {}),
        ...(Array.isArray(body.badgeItems) ? { badgeItems: body.badgeItems } : {}),
        ...(body.ctaText !== undefined ? { ctaText: body.ctaText || null } : {}),
        ...(body.ctaLink !== undefined ? { ctaLink: body.ctaLink || null } : {}),
        ...(body.secondaryCtaText !== undefined ? { secondaryCtaText: body.secondaryCtaText || null } : {}),
        ...(body.secondaryCtaLink !== undefined ? { secondaryCtaLink: body.secondaryCtaLink || null } : {}),
        ...(body.imageUrl ? { imageUrl: body.imageUrl } : {}),
        ...(body.placement ? { placement: body.placement } : {}),
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "UPDATE_BANNER",
      entityType: "Banner",
      entityId: id,
      req,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[PATCH /api/banners/[id]]", error);
    return NextResponse.json({ error: "Failed to update banner." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("banners.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    await prisma.banner.delete({ where: { id } });
    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_BANNER",
      entityType: "Banner",
      entityId: id,
      req,
    });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/banners/[id]]", error);
    return NextResponse.json({ error: "Failed to delete banner." }, { status: 500 });
  }
}
