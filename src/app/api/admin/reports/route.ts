import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

function getDateWindow(range: string, fromParam?: string | null, toParam?: string | null) {
  const now = new Date();
  let from = new Date(now);
  let to = new Date(now);
  to.setHours(23, 59, 59, 999);

  if (range === "today") {
    from.setHours(0, 0, 0, 0);
  } else if (range === "week") {
    from.setDate(now.getDate() - 7);
    from.setHours(0, 0, 0, 0);
  } else if (range === "month") {
    from = new Date(now.getFullYear(), now.getMonth(), 1);
  } else if (range === "year") {
    from = new Date(now.getFullYear(), 0, 1);
  } else if (range === "custom" && fromParam) {
    from = new Date(fromParam);
    if (toParam) {
      to = new Date(`${toParam}T23:59:59.999Z`);
    }
  } else {
    from = new Date(now.getFullYear() - 5, 0, 1);
  }

  return { from, to };
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApi("reports.view");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "month";
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");
    const { from, to } = getDateWindow(range, fromParam, toParam);

    const [enquiries, siteVisits, properties, followUps] = await Promise.all([
      prisma.enquiry.findMany({
        where: { createdAt: { gte: from, lte: to } },
        include: {
          property: { select: { title: true, category: { select: { name: true } } } },
          assignedTo: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.siteVisit.findMany({
        where: { createdAt: { gte: from, lte: to } },
        include: {
          property: { select: { title: true } },
          assignedTo: { select: { name: true } },
        },
        orderBy: { preferredDate: "desc" },
      }),
      prisma.property.findMany({
        where: { isArchived: false },
        include: { category: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.leadFollowUp.findMany({
        where: { createdAt: { gte: from, lte: to } },
        include: {
          adminUser: { select: { name: true } },
          enquiry: { select: { trackingId: true, fullName: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    // Lead conversion breakdown
    const leadStatusCounts: Record<string, number> = {};
    const categoryEnquiryCounts: Record<string, number> = {};
    for (const e of enquiries) {
      leadStatusCounts[e.status] = (leadStatusCounts[e.status] || 0) + 1;
      const cat = e.categoryName || e.property?.category?.name || "General";
      categoryEnquiryCounts[cat] = (categoryEnquiryCounts[cat] || 0) + 1;
    }

    const totalLeads = enquiries.length;
    const convertedLeads = leadStatusCounts.CONVERTED || 0;
    const conversionRate = totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0;

    // Property availability breakdown
    const availabilityCounts: Record<string, number> = {};
    for (const p of properties) {
      availabilityCounts[p.status] = (availabilityCounts[p.status] || 0) + 1;
    }

    // Staff follow-up counts
    const staffFollowUpMap: Record<string, number> = {};
    for (const f of followUps) {
      const name = f.adminUser?.name || "Unassigned";
      staffFollowUpMap[name] = (staffFollowUpMap[name] || 0) + 1;
    }

    return NextResponse.json({
      range: { type: range, from: from.toISOString(), to: to.toISOString() },
      summary: {
        totalEnquiries: totalLeads,
        convertedLeads,
        conversionRate,
        totalSiteVisits: siteVisits.length,
        completedVisits: siteVisits.filter((v) => v.status === "COMPLETED").length,
        totalProperties: properties.length,
        availableProperties: properties.filter((p) => p.status === "AVAILABLE").length,
        totalFollowUps: followUps.length,
      },
      leadStatusBreakdown: Object.entries(leadStatusCounts).map(([status, count]) => ({
        status,
        count,
      })),
      categoryEnquiries: Object.entries(categoryEnquiryCounts).map(([category, count]) => ({
        category,
        count,
      })),
      propertyAvailability: Object.entries(availabilityCounts).map(([status, count]) => ({
        status,
        count,
      })),
      staffFollowUps: Object.entries(staffFollowUpMap).map(([staff, count]) => ({
        staff,
        count,
      })),
      enquiries,
      siteVisits,
      properties,
      followUps,
    });
  } catch (error) {
    console.error("[GET /api/admin/reports]", error);
    return NextResponse.json({ error: "Failed to generate report." }, { status: 500 });
  }
}
