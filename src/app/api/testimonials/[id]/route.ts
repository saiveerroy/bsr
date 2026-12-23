import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("testimonials.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
    const { id } = await context.params;
    const body = await req.json();

    const updated = await prisma.testimonial.update({
      where: { id },
      data: {
        ...(body.customerName ? { customerName: body.customerName } : {}),
        ...(body.customerRole !== undefined ? { customerRole: body.customerRole || null } : {}),
        ...(body.location !== undefined ? { location: body.location || null } : {}),
        ...(body.propertyPurchased !== undefined
          ? { propertyPurchased: body.propertyPurchased || null }
          : {}),
        ...(body.rating !== undefined ? { rating: Number(body.rating) } : {}),
        ...(body.content !== undefined ? { content: body.content } : {}),
        ...(typeof body.isApproved === "boolean" ? { isApproved: body.isApproved } : {}),
        ...(typeof body.isFeatured === "boolean" ? { isFeatured: body.isFeatured } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "UPDATE_TESTIMONIAL",
      entityType: "Testimonial",
      entityId: id,
      req,
    });
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[PATCH /api/testimonials/[id]]", error);
    return NextResponse.json({ error: "Failed to update testimonial." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("testimonials.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
    const { id } = await context.params;
    await prisma.testimonial.delete({ where: { id } });
    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_TESTIMONIAL",
      entityType: "Testimonial",
      entityId: id,
      req,
    });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/testimonials/[id]]", error);
    return NextResponse.json({ error: "Failed to delete testimonial." }, { status: 500 });
  }
}
