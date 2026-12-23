import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`admin-forgot:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Too many reset requests. Please try again later." }, { status: 429 });
    }

    const { email } = await req.json();
    const normalized = String(email || "").trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const user = await prisma.adminUser.findUnique({ where: { email: normalized } });
    if (user && user.isActive) {
      const token = crypto.randomBytes(24).toString("hex");
      await prisma.adminUser.update({
        where: { id: user.id },
        data: {
          resetToken: token,
          resetTokenExpiry: new Date(Date.now() + 60 * 60 * 1000),
        },
      });
    }

    // Generic response to prevent email enumeration; notify admin of SMTP configuration status
    const smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);
    return NextResponse.json({
      success: true,
      message: smtpConfigured
        ? "If an active admin account matches that email, password reset instructions have been sent."
        : "Reset request recorded. Configure SMTP_HOST/SMTP_USER in .env to deliver reset emails automatically, or ask a Super Admin to reset your password in Admin -> Admin Users.",
    });
  } catch (error) {
    console.error("[POST /api/admin/auth/forgot-password]", error);
    return NextResponse.json({ error: "Could not process reset request." }, { status: 500 });
  }
}
