import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, logAdminAudit, requireAdminApi } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("users.manage");
    if (!auth.admin) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    const body = await req.json();

    const updateData: Record<string, unknown> = {};
    if (body.name) updateData.name = String(body.name).trim();
    if (body.phone !== undefined) updateData.phone = body.phone || null;
    if (body.roleId) updateData.roleId = body.roleId;
    if (typeof body.isActive === "boolean") {
      if (id === auth.admin.id && !body.isActive) {
        return NextResponse.json({ error: "You cannot deactivate your own active admin account." }, { status: 400 });
      }
      updateData.isActive = body.isActive;
    }
    if (body.password && String(body.password).length >= 8) {
      updateData.passwordHash = await hashPassword(String(body.password));
    }

    const updated = await prisma.adminUser.update({
      where: { id },
      data: updateData,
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
      action: "UPDATE_ADMIN_USER",
      entityType: "AdminUser",
      entityId: id,
      details: { email: updated.email, isActive: updated.isActive, role: updated.role.code },
      req,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[PATCH /api/admin/users/[id]]", error);
    return NextResponse.json({ error: "Failed to update admin user." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi("users.manage");
    if (!auth.admin) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await context.params;
    if (id === auth.admin.id) {
      return NextResponse.json({ error: "You cannot delete your own active account." }, { status: 400 });
    }

    await prisma.adminUser.delete({ where: { id } });
    await logAdminAudit({
      admin: auth.admin,
      action: "DELETE_ADMIN_USER",
      entityType: "AdminUser",
      entityId: id,
      req,
    });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/admin/users/[id]]", error);
    return NextResponse.json({ error: "Failed to delete admin user." }, { status: 500 });
  }
}
