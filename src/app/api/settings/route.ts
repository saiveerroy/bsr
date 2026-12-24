import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAudit, requireAdminApi } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-data";

const KEY_PERMISSION_MAP: Record<string, string> = {
  general: "settings.manage",
  socialLinks: "settings.manage",
  seo: "seo.manage",
  homepageSections: "content.manage",
  whyChooseUs: "content.manage",
  coreActivities: "content.manage",
  faqs: "content.manage",
  aboutContent: "content.manage",
  footerContent: "content.manage",
  legalContent: "content.manage",
};

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({
      settings,
      integrations: {
        vercelBlobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
        s3Configured: Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID),
        googleMapsConfigured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
        googleOAuthConfigured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        smsOtpConfigured: Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY),
        smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
      },
    });
  } catch (error) {
    console.error("[GET /api/settings]", error);
    return NextResponse.json({ error: "Failed to load settings." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const key = String(body.key || "").trim();
    const value = body.value;
    const group = String(body.group || "GENERAL").toUpperCase();

    if (!key || value === undefined) {
      return NextResponse.json({ error: "Setting key and value are required." }, { status: 400 });
    }

    const requiredPermission = KEY_PERMISSION_MAP[key] || "settings.manage";
    const auth = await requireAdminApi(requiredPermission);
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const saved = await prisma.websiteSetting.upsert({
      where: { key },
      update: { value, group },
      create: { key, value, group },
    });

    await logAdminAudit({
      admin: auth.admin,
      action: "UPDATE_SETTING",
      entityType: "WebsiteSetting",
      entityId: saved.id,
      details: { key, group },
      req,
    });

    return NextResponse.json({ item: saved });
  } catch (error) {
    console.error("[PUT /api/settings]", error);
    return NextResponse.json({ error: "Failed to update setting." }, { status: 500 });
  }
}
