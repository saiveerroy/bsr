import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp, getCurrentCustomer, requireAdminApi } from "@/lib/auth";
import { hasLiveDatabaseConfig } from "@/lib/demo-data";
import { checkRateLimit } from "@/lib/rate-limit";
import { siteVisitSchema } from "@/lib/validators";
import { generateTrackingCode } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApi("visits.view");
    if (!auth.admin) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status")?.trim() || "";
    const propertyId = searchParams.get("propertyId")?.trim() || "";
    const fromDate = searchParams.get("fromDate")?.trim() || "";
    const toDate = searchParams.get("toDate")?.trim() || "";

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (propertyId) where.propertyId = propertyId;
    if (fromDate || toDate) {
      where.preferredDate = {
        ...(fromDate ? { gte: new Date(fromDate) } : {}),
        ...(toDate ? { lte: new Date(`${toDate}T23:59:59.999Z`) } : {}),
      };
    }

    if (auth.admin.roleCode === "SALES_EXECUTIVE") {
      where.OR = [{ assignedToId: auth.admin.id }, { assignedToId: null }];
    }

    const items = await prisma.siteVisit.findMany({
      where,
      include: {
        property: { select: { id: true, title: true, slug: true, location: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
      },
      orderBy: [{ preferredDate: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/site-visits]", error);
    return NextResponse.json({ error: "Failed to fetch site visits." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`sitevisit:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many booking requests. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = siteVisitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your booking details.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (!hasLiveDatabaseConfig()) {
      return NextResponse.json(
        {
          error:
            "This site is running in frontend preview mode without a database connected yet. Connect PostgreSQL (DATABASE_URL) in Vercel to store site visit bookings.",
        },
        { status: 503 }
      );
    }
    const customer = await getCurrentCustomer().catch(() => null);

    let resolvedPropertyName = data.propertyName || null;
    if (data.propertyId && !resolvedPropertyName) {
      const prop = await prisma.property.findUnique({
        where: { id: data.propertyId },
        select: { title: true },
      });
      resolvedPropertyName = prop?.title || null;
    }

    const bookingCode = generateTrackingCode("BSR-VIS");
    const visit = await prisma.siteVisit.create({
      data: {
        bookingCode,
        customerName: data.customerName,
        mobile: data.mobile,
        email: data.email || null,
        propertyId: data.propertyId || null,
        propertyName: resolvedPropertyName,
        preferredDate: new Date(data.preferredDate),
        preferredTime: data.preferredTime,
        visitorsCount: data.visitorsCount,
        requirements: data.requirements || null,
        customerId: customer?.id || null,
        history: [
          {
            at: new Date().toISOString(),
            status: "REQUESTED",
            note: `Requested visit for ${data.preferredDate} at ${data.preferredTime}`,
          },
        ],
      },
    });

    await prisma.notification
      .create({
        data: {
          recipientType: "ADMIN",
          title: `Site Visit Request: ${visit.customerName}`,
          message: `${visit.bookingCode} — ${visit.propertyName || "General Visit"} on ${data.preferredDate} (${data.preferredTime})`,
          type: "SITE_VISIT",
          link: "/admin/site-visits",
        },
      })
      .catch(() => {});

    return NextResponse.json(
      {
        success: true,
        bookingCode: visit.bookingCode,
        visit,
        message: `Site visit booked! Reference code: ${visit.bookingCode}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/site-visits]", error);
    return NextResponse.json({ error: "Failed to book site visit." }, { status: 500 });
  }
}
