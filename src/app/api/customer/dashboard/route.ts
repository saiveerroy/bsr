import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth";

export async function GET() {
  try {
    const customer = await getCurrentCustomer();
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [savedProperties, enquiries, siteVisits, notifications, searchHistory] =
      await Promise.all([
        prisma.savedProperty.findMany({
          where: { userId: customer.id },
          include: {
            property: {
              include: {
                category: true,
                images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.enquiry.findMany({
          where: {
            OR: [
              { customerId: customer.id },
              ...(customer.email ? [{ email: customer.email }] : []),
            ],
          },
          include: {
            property: { select: { id: true, title: true, slug: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.siteVisit.findMany({
          where: {
            OR: [
              { customerId: customer.id },
              ...(customer.email ? [{ email: customer.email }] : []),
            ],
          },
          include: {
            property: { select: { id: true, title: true, slug: true, location: true } },
          },
          orderBy: { preferredDate: "desc" },
        }),
        prisma.notification.findMany({
          where: {
            OR: [
              { recipientType: "CUSTOMER", userId: customer.id },
              { recipientType: "ALL_CUSTOMERS" },
            ],
          },
          orderBy: { createdAt: "desc" },
          take: 30,
        }),
        prisma.searchHistory.findMany({
          where: { userId: customer.id },
          orderBy: { createdAt: "desc" },
          take: 15,
        }),
      ]);

    return NextResponse.json({
      customer,
      savedProperties: savedProperties.map((s) => s.property),
      enquiries,
      siteVisits,
      notifications,
      searchHistory,
    });
  } catch (error) {
    console.error("[GET /api/customer/dashboard]", error);
    return NextResponse.json({ error: "Failed to load customer dashboard." }, { status: 500 });
  }
}
