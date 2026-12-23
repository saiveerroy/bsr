import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";

export async function GET() {
  try {
    const auth = await requireAdminApi("notifications.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const items = await prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    });
    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/admin/notifications]", error);
    return NextResponse.json({ error: "Failed to load notifications." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi("notifications.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const title = String(body.title || "").trim();
    const message = String(body.message || "").trim();
    if (!title || !message) {
      return NextResponse.json({ error: "Title and message are required." }, { status: 400 });
    }

    const created = await prisma.notification.create({
      data: {
        recipientType: body.recipientType || "ALL_CUSTOMERS",
        userId: body.userId || null,
        title,
        message,
        type: body.type || "ANNOUNCEMENT",
        link: body.link || "/properties",
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "SEND_NOTIFICATION",
      entityType: "Notification",
      entityId: created.id,
      details: { title, recipientType: created.recipientType },
      req,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/notifications]", error);
    return NextResponse.json({ error: "Failed to create notification." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminApi("notifications.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    if (body.markAllAdminRead) {
      await prisma.notification.updateMany({
        where: { recipientType: "ADMIN", isRead: false },
        data: { isRead: true },
      });
      return NextResponse.json({ success: true });
    }

    if (body.id) {
      await prisma.notification.update({
        where: { id: body.id },
        data: { isRead: Boolean(body.isRead ?? true) },
      });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[PATCH /api/admin/notifications]", error);
    return NextResponse.json({ error: "Failed to update notification." }, { status: 500 });
  }
}
