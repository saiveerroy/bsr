import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp, getCurrentCustomer, logAdminAudit, requireAdminApi } from "@/lib/auth";
import { hasLiveDatabaseConfig } from "@/lib/demo-data";
import { checkRateLimit } from "@/lib/rate-limit";
import { enquirySchema } from "@/lib/validators";
import { generateTrackingCode } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApi("enquiries.view");
    if (!auth.admin) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";
    const assignedToId = searchParams.get("assignedToId")?.trim() || "";

    const where: Record<string, unknown> = {};
    if (q) {
      where.OR = [
        { fullName: { contains: q, mode: "insensitive" } },
        { mobile: { contains: q, mode: "insensitive" } },
        { trackingId: { contains: q, mode: "insensitive" } },
        { propertyName: { contains: q, mode: "insensitive" } },
        { preferredLocation: { contains: q, mode: "insensitive" } },
      ];
    }
    if (status) where.status = status;

    // Sales executives see leads assigned to them or unassigned leads unless explicitly filtered
    if (auth.admin.roleCode === "SALES_EXECUTIVE") {
      where.AND = [
        {
          OR: [{ assignedToId: auth.admin.id }, { assignedToId: null }],
        },
      ];
    } else if (assignedToId) {
      where.assignedToId = assignedToId === "unassigned" ? null : assignedToId;
    }

    const items = await prisma.enquiry.findMany({
      where,
      include: {
        property: { select: { id: true, title: true, slug: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
        followUps: {
          include: { adminUser: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/enquiries]", error);
    return NextResponse.json({ error: "Failed to fetch enquiries." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`enquiry:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many enquiry submissions. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your enquiry details.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (!hasLiveDatabaseConfig()) {
      return NextResponse.json(
        {
          error:
            "This site is running in frontend preview mode without a database connected yet. Connect PostgreSQL (DATABASE_URL) in Vercel to save customer enquiries.",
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

    const trackingId = generateTrackingCode("BSR-ENQ");

    const enquiry = await prisma.enquiry.create({
      data: {
        trackingId,
        fullName: data.fullName,
        mobile: data.mobile,
        whatsapp: data.whatsapp || data.mobile,
        email: data.email || null,
        propertyId: data.propertyId || null,
        propertyName: resolvedPropertyName,
        categoryName: data.categoryName || null,
        preferredLocation: data.preferredLocation || null,
        budgetRange: data.budgetRange || null,
        message: data.message || null,
        contactConsent: data.contactConsent,
        source: data.source || "WEBSITE",
        customerId: customer?.id || null,
      },
    });

    // Notify Admin Panel of new lead
    await prisma.notification
      .create({
        data: {
          recipientType: "ADMIN",
          title: `New Lead: ${enquiry.fullName}`,
          message: `${enquiry.trackingId} — ${enquiry.propertyName || enquiry.categoryName || "General Enquiry"} (${enquiry.mobile})`,
          type: "ENQUIRY",
          link: "/admin/enquiries",
        },
      })
      .catch(() => {});

    return NextResponse.json(
      {
        success: true,
        trackingId: enquiry.trackingId,
        enquiry,
        message: `Thank you! Your enquiry has been received. Tracking ID: ${enquiry.trackingId}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/enquiries]", error);
    return NextResponse.json({ error: "Failed to submit enquiry. Please try again." }, { status: 500 });
  }
}
