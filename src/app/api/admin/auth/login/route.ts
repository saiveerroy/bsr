import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAdminSession, getClientIp, logAdminAudit, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many admin sign-in attempts. Please try again in 15 minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid admin email and password." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const adminUser = await prisma.adminUser.findUnique({
      where: { email },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
      },
    });

    if (!adminUser || !adminUser.isActive) {
      return NextResponse.json({ error: "Invalid credentials or inactive account." }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, adminUser.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials or inactive account." }, { status: 401 });
    }

    await prisma.adminUser.update({
      where: { id: adminUser.id },
      data: { lastLoginAt: new Date() },
    });

    await createAdminSession(adminUser.id, req);

    await logAdminAudit({
      admin: { id: adminUser.id, email: adminUser.email },
      action: "ADMIN_LOGIN",
      entityType: "AdminSession",
      details: { role: adminUser.role.code },
      req,
    });

    return NextResponse.json({
      admin: {
        id: adminUser.id,
        name: adminUser.name,
        email: adminUser.email,
        roleCode: adminUser.role.code,
        roleName: adminUser.role.name,
        permissions: adminUser.role.permissions.map((rp) => rp.permission.code),
      },
    });
  } catch (error) {
    console.error("[POST /api/admin/auth/login]", error);
    return NextResponse.json({ error: "Admin login failed." }, { status: 500 });
  }
}
