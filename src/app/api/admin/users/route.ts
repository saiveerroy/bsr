import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, logAdminAudit, requireAdminApi } from "@/lib/auth";

export async function GET() {
  try {
    const auth = await requireAdminApi("users.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const [users, roles, auditLogs] = await Promise.all([
      prisma.adminUser.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          role: { select: { id: true, code: true, name: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.role.findMany({
        include: {
          permissions: { include: { permission: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({ users, roles, auditLogs });
  } catch (error) {
    console.error("[GET /api/admin/users]", error);
    return NextResponse.json({ error: "Failed to load admin users." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi("users.manage");
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const roleId = String(body.roleId || "");

    if (!name || !email || password.length < 8 || !roleId) {
      return NextResponse.json(
        { error: "Name, valid email, role, and a password of at least 8 characters are required." },
        { status: 400 }
      );
    }

    const exists = await prisma.adminUser.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: "An admin user with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const created = await prisma.adminUser.create({
      data: {
        name,
        email,
        phone: body.phone || null,
        passwordHash,
        roleId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        role: { select: { id: true, code: true, name: true } },
      },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "CREATE_ADMIN_USER",
      entityType: "AdminUser",
      entityId: created.id,
      details: { email: created.email, role: created.role.code },
      req,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/users]", error);
    return NextResponse.json({ error: "Failed to create admin user." }, { status: 500 });
  }
}
