import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { RoleCode } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hasLiveDatabaseConfig } from "@/lib/demo-data";

export const ADMIN_COOKIE_NAME = "bsr_admin_session";
export const CUSTOMER_COOKIE_NAME = "bsr_customer_session";

const SESSION_DURATION_DAYS = 7;

export function hashToken(rawToken: string): string {
  const secret = process.env.SESSION_SECRET || "bsr-dev-fallback-secret-change-in-prod";
  return crypto.createHmac("sha256", secret).update(rawToken).digest("hex");
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function getClientIp(req?: NextRequest | Request): string {
  if (!req) return "unknown";
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

// ============================================================================
// ADMIN AUTHENTICATION & RBAC
// ============================================================================

export type AuthenticatedAdmin = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  roleCode: RoleCode;
  roleName: string;
  permissions: string[];
};

export async function createAdminSession(
  adminUserId: string,
  req?: NextRequest | Request
): Promise<string> {
  const rawToken = generateSessionToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.adminSession.create({
    data: {
      tokenHash,
      adminUserId,
      ipAddress: getClientIp(req),
      userAgent: req?.headers.get("user-agent")?.slice(0, 250) || null,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return rawToken;
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (rawToken) {
    await prisma.adminSession
      .deleteMany({ where: { tokenHash: hashToken(rawToken) } })
      .catch(() => {});
  }
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function getCurrentAdmin(): Promise<AuthenticatedAdmin | null> {
  if (!hasLiveDatabaseConfig()) return null;
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: {
      adminUser: {
        include: {
          role: {
            include: {
              permissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt < new Date() || !session.adminUser.isActive) {
    await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  return {
    id: session.adminUser.id,
    name: session.adminUser.name,
    email: session.adminUser.email,
    phone: session.adminUser.phone,
    roleCode: session.adminUser.role.code,
    roleName: session.adminUser.role.name,
    permissions: session.adminUser.role.permissions.map((rp) => rp.permission.code),
  };
}

export function hasAdminPermission(
  admin: AuthenticatedAdmin | null,
  permissionCode?: string
): boolean {
  if (!admin) return false;
  if (admin.roleCode === "SUPER_ADMIN") return true;
  if (!permissionCode) return true;
  return admin.permissions.includes(permissionCode);
}

export async function requireAdminApi(
  permissionCode?: string
): Promise<
  | { admin: AuthenticatedAdmin; error: null; status?: undefined }
  | { admin: null; error: string; status: 401 | 403 }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { admin: null, error: "Unauthorized. Please sign in to the admin panel.", status: 401 };
  }
  if (permissionCode && !hasAdminPermission(admin, permissionCode)) {
    return {
      admin: null,
      error: `Forbidden. Your role (${admin.roleName}) does not have permission for this action (${permissionCode}).`,
      status: 403,
    };
  }
  return { admin, error: null };
}

export async function logAdminAudit(params: {
  admin: AuthenticatedAdmin | { id?: string; email?: string } | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  req?: NextRequest | Request;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        adminUserId: params.admin?.id || null,
        adminEmail: params.admin?.email || null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId || null,
        details: (params.details ?? {}) as object,
        ipAddress: getClientIp(params.req),
      },
    });
  } catch (err) {
    console.error("[AuditLog Error]", err);
  }
}

// ============================================================================
// CUSTOMER AUTHENTICATION
// ============================================================================

export type AuthenticatedCustomer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  avatarUrl: string | null;
  address: string | null;
};

export async function createCustomerSession(
  userId: string,
  req?: NextRequest | Request
): Promise<string> {
  const rawToken = generateSessionToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await prisma.customerSession.create({
    data: {
      tokenHash,
      userId,
      ipAddress: getClientIp(req),
      userAgent: req?.headers.get("user-agent")?.slice(0, 250) || null,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return rawToken;
}

export async function destroyCustomerSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  if (rawToken) {
    await prisma.customerSession
      .deleteMany({ where: { tokenHash: hashToken(rawToken) } })
      .catch(() => {});
  }
  cookieStore.delete(CUSTOMER_COOKIE_NAME);
}

export async function getCurrentCustomer(): Promise<AuthenticatedCustomer | null> {
  if (!hasLiveDatabaseConfig()) return null;
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const session = await prisma.customerSession.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: { user: true },
  });

  if (!session) return null;
  if (session.expiresAt < new Date() || !session.user.isActive) {
    await prisma.customerSession.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    phone: session.user.phone,
    whatsapp: session.user.whatsapp,
    avatarUrl: session.user.avatarUrl,
    address: session.user.address,
  };
}
