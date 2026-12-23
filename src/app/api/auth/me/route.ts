import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentCustomer();
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentCustomer();
    if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

    const body = await req.json();
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(body.name ? { name: String(body.name).trim() } : {}),
        ...(body.phone !== undefined ? { phone: String(body.phone).trim() || null } : {}),
        ...(body.whatsapp !== undefined ? { whatsapp: String(body.whatsapp).trim() || null } : {}),
        ...(body.address !== undefined ? { address: String(body.address).trim() || null } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        whatsapp: true,
        address: true,
        avatarUrl: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("[PATCH /api/auth/me]", error);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
