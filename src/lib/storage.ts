import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { put as putVercelBlob } from "@vercel/blob";

const ALLOWED_IMAGE_TYPES: Record<string, { ext: string; magic: number[] }> = {
  "image/jpeg": { ext: "jpg", magic: [0xff, 0xd8, 0xff] },
  "image/png": { ext: "png", magic: [0x89, 0x50, 0x4e, 0x47] },
  "image/webp": { ext: "webp", magic: [0x52, 0x49, 0x46, 0x46] },
};

const ALLOWED_DOC_TYPES: Record<string, { ext: string; magic: number[] }> = {
  "application/pdf": { ext: "pdf", magic: [0x25, 0x50, 0x44, 0x46] },
};

const IS_VERCEL = process.env.VERCEL === "1";
const MAX_IMAGE_BYTES = IS_VERCEL ? 4 * 1024 * 1024 : 10 * 1024 * 1024;
const MAX_DOC_BYTES = IS_VERCEL ? 4 * 1024 * 1024 : 20 * 1024 * 1024;

function matchesMagic(buf: Buffer, magic: number[]): boolean {
  if (buf.length < magic.length) return false;
  for (let i = 0; i < magic.length; i++) {
    if (buf[i] !== magic[i]) return false;
  }
  return true;
}

export function isVercelBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function isS3Configured(): boolean {
  return Boolean(
    process.env.S3_BUCKET &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY
  );
}

export async function saveUploadedFile(params: {
  file: File;
  folder: "properties" | "projects" | "banners" | "gallery" | "services" | "documents" | "avatars";
  allowDocuments?: boolean;
}): Promise<{
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
  storage: "vercel-blob" | "s3" | "local";
}> {
  const { file, folder, allowDocuments = false } = params;
  const mime = file.type;

  const isImage = Boolean(ALLOWED_IMAGE_TYPES[mime]);
  const isDoc = allowDocuments && Boolean(ALLOWED_DOC_TYPES[mime]);

  if (!isImage && !isDoc) {
    throw new Error(
      allowDocuments
        ? "Invalid file type. Allowed formats: JPEG, PNG, WebP, or PDF."
        : "Invalid image format. Allowed formats: JPEG, PNG, or WebP."
    );
  }

  const maxBytes = isDoc ? MAX_DOC_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes) {
    throw new Error(
      `File exceeds maximum allowed size of ${Math.round(maxBytes / (1024 * 1024))}MB.`
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const spec = isImage ? ALLOWED_IMAGE_TYPES[mime] : ALLOWED_DOC_TYPES[mime];
  if (!matchesMagic(buffer, spec.magic)) {
    throw new Error(
      "File signature verification failed. Uploaded content does not match its declared type."
    );
  }

  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${spec.ext}`;
  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "");

  // 1. Native Vercel Blob Storage (recommended on Vercel)
  if (isVercelBlobConfigured()) {
    const blob = await putVercelBlob(`${safeFolder}/${uniqueName}`, buffer, {
      access: "public",
      contentType: mime,
    });
    return {
      url: blob.url,
      fileName: uniqueName,
      mimeType: mime,
      size: buffer.length,
      storage: "vercel-blob",
    };
  }

  // 2. AWS S3 / Cloudflare R2 Object Storage
  if (isS3Configured()) {
    const client = new S3Client({
      region: process.env.S3_REGION || "ap-south-1",
      endpoint: process.env.S3_ENDPOINT || undefined,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
      forcePathStyle: Boolean(process.env.S3_ENDPOINT),
    });

    const key = `${safeFolder}/${uniqueName}`;
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: key,
        Body: buffer,
        ContentType: mime,
      })
    );

    const baseUrl =
      process.env.S3_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
      `https://${process.env.S3_BUCKET}.s3.${process.env.S3_REGION || "ap-south-1"}.amazonaws.com`;

    return {
      url: `${baseUrl}/${key}`,
      fileName: uniqueName,
      mimeType: mime,
      size: buffer.length,
      storage: "s3",
    };
  }

  // 3. Guard read-only serverless filesystem on Vercel
  if (IS_VERCEL) {
    throw new Error(
      "Cloud storage is required for uploads on Vercel. Connect Vercel Blob (BLOB_READ_WRITE_TOKEN) in Vercel Storage or configure S3/R2 environment variables."
    );
  }

  // 4. Local Disk Fallback (for local development & VPS)
  const uploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await fs.mkdir(uploadDir, { recursive: true });
  const targetPath = path.join(uploadDir, uniqueName);
  await fs.writeFile(targetPath, buffer);

  return {
    url: `/uploads/${safeFolder}/${uniqueName}`,
    fileName: uniqueName,
    mimeType: mime,
    size: buffer.length,
    storage: "local",
  };
}
