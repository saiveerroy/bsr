import { NextRequest, NextResponse } from "next/server";
import { destroyAdminSession, getCurrentAdmin, logAdminAudit } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (admin) {
    await logAdminAudit({
      admin,
      action: "ADMIN_LOGOUT",
      entityType: "AdminSession",
      req,
    });
  }
  await destroyAdminSession();
  return NextResponse.json({ success: true });
}
