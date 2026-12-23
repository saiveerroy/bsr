import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth";

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ items: [], ids: [] });

  const saved = await prisma.savedProperty.findMany({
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
  });

  return NextResponse.json({
    items: saved.map((s) => s.property),
    ids: saved.map((s) => s.propertyId),
  });
}

export async function POST(req: NextRequest) {
  try {
    const customer = await getCurrentCustomer();
    if (!customer) {
      return NextResponse.json(
        { error: "Please sign in to save properties to your account.", requiresAuth: true },
        { status: 401 }
      );
    }

    const { propertyId } = await req.json();
    if (!propertyId) {
      return NextResponse.json({ error: "Property ID is required." }, { status: 400 });
    }

    const existing = await prisma.savedProperty.findUnique({
      where: { userId_propertyId: { userId: customer.id, propertyId } },
    });

    if (existing) {
      await prisma.savedProperty.delete({ where: { id: existing.id } });
      return NextResponse.json({ saved: false });
    }

    await prisma.savedProperty.create({
      data: { userId: customer.id, propertyId },
    });
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("[POST /api/customer/saved]", error);
    return NextResponse.json({ error: "Could not update saved property." }, { status: 500 });
  }
}
