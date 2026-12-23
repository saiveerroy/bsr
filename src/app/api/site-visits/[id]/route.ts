import { NextRequest, NextResponse } from "next/server";
import { SiteVisitStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("visits.manage");
    if (!auth.admin) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    const existing = await prisma.siteVisit.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Site visit not found." }, { status: 404 });
    }

    const body = await req.json();
    const updateData: Record<string, unknown> = {};
    const historyArr = Array.isArray(existing.history) ? [...(existing.history as object[])] : [];

    if (body.status && Object.values(SiteVisitStatus).includes(body.status)) {
      updateData.status = body.status;
    }
    if (body.preferredDate) {
      updateData.preferredDate = new Date(body.preferredDate);
    }
    if (body.preferredTime) {
      updateData.preferredTime = body.preferredTime;
    }
    if (body.assignedToId !== undefined) {
      updateData.assignedToId = body.assignedToId || null;
    }
    if (body.customerFeedback !== undefined) {
      updateData.customerFeedback = body.customerFeedback;
    }
    if (body.adminNotes !== undefined) {
      updateData.adminNotes = body.adminNotes;
    }

    historyArr.push({
      at: new Date().toISOString(),
      by: auth.admin.name,
      status: (body.status as string) || existing.status,
      note:
        body.historyNote ||
        body.adminNotes ||
        `Updated status to ${(body.status as string) || existing.status}`,
    });
    updateData.history = historyArr;

    const updated = await prisma.siteVisit.update({
      where: { id },
      data: updateData,
      include: {
        property: { select: { id: true, title: true, slug: true, location: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });

    // Notify logged-in customer if status changed
    if (existing.customerId && body.status && body.status !== existing.status) {
      await prisma.notification
        .create({
          data: {
            recipientType: "CUSTOMER",
            userId: existing.customerId,
            title: `Site Visit ${body.status}`,
            message: `Your site visit (${existing.bookingCode}) for ${existing.propertyName || "BSR Property"} is now ${body.status}.`,
            type: "SITE_VISIT",
            link: "/account",
          },
        })
        .catch(() => {});
    }

    await logAdminAudit({
      admin: auth.admin,
      action: "UPDATE_SITE_VISIT",
      entityType: "SiteVisit",
      entityId: id,
      details: { bookingCode: existing.bookingCode, status: updateData.status },
      req,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[PATCH /api/site-visits/[id]]", error);
    return NextResponse.json({ error: "Failed to update site visit." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("visits.manage");
    if (!auth.admin) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { id } = await context.params;
    await prisma.siteVisit.delete({ where: { id } });
    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_SITE_VISIT",
      entityType: "SiteVisit",
      entityId: id,
      req,
    });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/site-visits/[id]]", error);
    return NextResponse.json({ error: "Failed to delete site visit." }, { status: 500 });
  }
}
