import { NextRequest, NextResponse } from "next/server";
import { LeadStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("enquiries.manage");
    if (!auth.admin) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    const existing = await prisma.enquiry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }

    const body = await req.json();
    const updateData: Record<string, unknown> = {};

    if (body.status && Object.values(LeadStatus).includes(body.status)) {
      updateData.status = body.status;
    }
    if (body.assignedToId !== undefined) {
      updateData.assignedToId = body.assignedToId || null;
    }
    if (body.internalNotes !== undefined) {
      updateData.internalNotes = body.internalNotes;
    }
    if (body.nextFollowUpDate !== undefined) {
      updateData.nextFollowUpDate = body.nextFollowUpDate ? new Date(body.nextFollowUpDate) : null;
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data: updateData,
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        property: { select: { id: true, title: true, slug: true } },
        followUps: {
          include: { adminUser: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (body.followUpNote && String(body.followUpNote).trim()) {
      await prisma.leadFollowUp.create({
        data: {
          enquiryId: id,
          adminUserId: auth.admin.id,
          channel: body.followUpChannel || "CALL",
          outcome: body.followUpOutcome || null,
          notes: String(body.followUpNote).trim(),
          nextDate: body.nextFollowUpDate ? new Date(body.nextFollowUpDate) : null,
          statusAfter: (body.status as LeadStatus) || existing.status,
        },
      });
    }

    // Reload with latest follow-ups
    const finalItem = await prisma.enquiry.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        property: { select: { id: true, title: true, slug: true } },
        followUps: {
          include: { adminUser: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "UPDATE_ENQUIRY",
      entityType: "Enquiry",
      entityId: id,
      details: { trackingId: existing.trackingId, status: updateData.status },
      req,
    });

    return NextResponse.json({ item: finalItem ?? updated });
  } catch (error) {
    console.error("[PATCH /api/enquiries/[id]]", error);
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("enquiries.manage");
    if (!auth.admin) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { id } = await context.params;
    await prisma.enquiry.delete({ where: { id } });
    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_ENQUIRY",
      entityType: "Enquiry",
      entityId: id,
      req,
    });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/enquiries/[id]]", error);
    return NextResponse.json({ error: "Failed to delete enquiry." }, { status: 500 });
  }
}
