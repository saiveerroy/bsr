import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin, logAdminAudit, requireAdminApi } from "@/lib/auth";
import { testimonialSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  try {
    const all = new URL(req.url).searchParams.get("all") === "true";
    if (all) {
      const auth = await requireAdminApi("testimonials.manage");
      if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const items = await prisma.testimonial.findMany({
      where: all ? {} : { isApproved: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/testimonials]", error);
    return NextResponse.json({ error: "Failed to load testimonials." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    const body = await req.json();
    const parsed = testimonialSchema.safeParse({
      ...body,
      isApproved: admin ? Boolean(body.isApproved) : false,
      isFeatured: admin ? Boolean(body.isFeatured) : false,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.testimonial.create({
      data: {
        customerName: d.customerName,
        customerRole: d.customerRole || null,
        location: d.location || null,
        propertyPurchased: d.propertyPurchased || null,
        rating: d.rating,
        content: d.content,
        avatarUrl: d.avatarUrl || null,
        isApproved: d.isApproved,
        isFeatured: d.isFeatured,
        sortOrder: d.sortOrder,
      },
    });

    if (admin) {
      await logAdminAudit({
        admin,
        action: "CREATE_TESTIMONIAL",
        entityType: "Testimonial",
        entityId: created.id,
        req,
      });
    }

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/testimonials]", error);
    return NextResponse.json({ error: "Failed to save testimonial." }, { status: 500 });
  }
}
