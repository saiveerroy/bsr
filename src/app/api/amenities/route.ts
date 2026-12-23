import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  try {
    const items = await prisma.amenity.findMany({ orderBy: { name: "asc" } });
    return NextResponse.json({ items });
  } catch (error) {
    console.error("[GET /api/amenities]", error);
    return NextResponse.json({ error: "Failed to load amenities." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi("properties.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Amenity name is required." }, { status: 400 });

    const item = await prisma.amenity.upsert({
      where: { name },
      update: {},
      create: {
        name,
        icon: body.icon || "CheckCircle2",
        category: body.category || "General",
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/amenities]", error);
    return NextResponse.json({ error: "Failed to create amenity." }, { status: 500 });
  }
}
