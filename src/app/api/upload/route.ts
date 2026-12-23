import { NextRequest, NextResponse } from "next/server";
import { getClientIp, logAdminAudit, requireAdminApi } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { saveUploadedFile } from "@/lib/storage";

const ALLOWED_FOLDERS = [
  "properties",
  "projects",
  "banners",
  "gallery",
  "services",
  "documents",
  "avatars",
] as const;

type AllowedFolder = (typeof ALLOWED_FOLDERS)[number];

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApi();
    if (!auth.admin) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`upload:${auth.admin.id}:${ip}`, 40, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Upload rate limit reached. Please try again shortly." }, { status: 429 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "properties");
    const allowDocuments = String(formData.get("allowDocuments") || "false") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const folder: AllowedFolder = ALLOWED_FOLDERS.includes(folderRaw as AllowedFolder)
      ? (folderRaw as AllowedFolder)
      : "properties";

    const result = await saveUploadedFile({ file, folder, allowDocuments });

    await logAdminAudit({
      admin: auth.admin,
      action: "UPLOAD_FILE",
      entityType: "Media",
      details: { folder, fileName: result.fileName, storage: result.storage, size: result.size },
      req,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "File upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
