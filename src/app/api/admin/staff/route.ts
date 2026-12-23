import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdminApi("dashboard.view");
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const items = await prisma.adminUser.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      email: true,
      role: { select: { code: true, name: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ items });
}
