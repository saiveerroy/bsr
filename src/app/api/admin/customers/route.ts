import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApi("customers.view");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const q = new URL(req.url).searchParams.get("q")?.trim() || "";
    const where: Record<string, unknown> = q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
          ],
        }
      : {};

    const items = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        whatsapp: true,
        address: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        _count: {
          select: {
            savedProperties: true,
            enquiries: true,
            siteVisits: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/admin/customers]", error);
    return NextResponse.json({ error: "Failed to load customers." }, { status: 500 });
  }
}
