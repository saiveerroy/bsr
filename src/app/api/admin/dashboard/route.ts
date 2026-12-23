import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  try {
    const auth = await requireAdminApi("dashboard.view");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 13);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalProperties,
      activeProperties,
      soldProperties,
      totalProjects,
      ongoingProjects,
      completedProjects,
      totalEnquiries,
      todaysEnquiries,
      pendingSiteVisits,
      confirmedSiteVisits,
      totalCustomers,
      categories,
      recentEnquiries,
      recentSiteVisits,
      recentActivities,
      trendEnquiries,
      unreadAdminNotifications,
    ] = await Promise.all([
      prisma.property.count({ where: { isArchived: false } }),
      prisma.property.count({
        where: { isArchived: false, isPublished: true, status: { not: "SOLD" } },
      }),
      prisma.property.count({ where: { isArchived: false, status: "SOLD" } }),
      prisma.project.count({ where: { isArchived: false } }),
      prisma.project.count({ where: { isArchived: false, status: "ONGOING" } }),
      prisma.project.count({ where: { isArchived: false, status: "COMPLETED" } }),
      prisma.enquiry.count(),
      prisma.enquiry.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.siteVisit.count({ where: { status: "REQUESTED" } }),
      prisma.siteVisit.count({ where: { status: "CONFIRMED" } }),
      prisma.user.count(),
      prisma.propertyCategory.findMany({
        include: {
          _count: { select: { properties: { where: { isArchived: false } } } },
        },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.enquiry.findMany({
        include: {
          assignedTo: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.siteVisit.findMany({
        include: {
          assignedTo: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.enquiry.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true },
      }),
      prisma.notification.count({
        where: { recipientType: "ADMIN", isRead: false },
      }),
    ]);

    // Build 14-day enquiry trend buckets
    const trendMap = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
      trendMap.set(label, 0);
    }
    for (const e of trendEnquiries) {
      const label = new Date(e.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
      if (trendMap.has(label)) {
        trendMap.set(label, (trendMap.get(label) || 0) + 1);
      }
    }

    const enquiryTrend = Array.from(trendMap.entries()).map(([date, enquiries]) => ({
      date,
      enquiries,
    }));

    const categoryDistribution = categories.map((c) => ({
      name: c.name,
      count: c._count.properties,
      color: c.accentColor,
    }));

    return NextResponse.json({
      stats: {
        totalProperties,
        activeProperties,
        soldProperties,
        totalProjects,
        ongoingProjects,
        completedProjects,
        totalEnquiries,
        todaysEnquiries,
        pendingSiteVisits,
        confirmedSiteVisits,
        totalCustomers,
        unreadAdminNotifications,
      },
      enquiryTrend,
      categoryDistribution,
      recentEnquiries,
      recentSiteVisits,
      recentActivities,
    });
  } catch (error) {
    console.error("[GET /api/admin/dashboard]", error);
    return NextResponse.json({ error: "Failed to load dashboard statistics." }, { status: 500 });
  }
}
