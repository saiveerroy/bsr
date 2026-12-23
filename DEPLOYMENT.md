# BSR Developers — Production Deployment & Operations Guide

## 1. Recommended Production Infrastructure

- **Application Host:** Vercel, AWS ECS / Amplify, Railway, Render, or a hardened Linux VPS with Node.js 22+ and PM2/Nginx.
- **PostgreSQL Database:** Managed PostgreSQL 16 (AWS RDS, Neon, Supabase, or DigitalOcean Managed PostgreSQL) with SSL enabled (`?sslmode=require`).
- **Object Storage:** AWS S3 or Cloudflare R2 bucket configured via `S3_*` environment variables so uploaded property images, floor plans, layout plans, and brochures persist across stateless container deployments.

---

## 2. Production Environment Checklist

Set all required secrets in your hosting provider's secret manager (never commit `.env`):

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | Production PostgreSQL connection string |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical domain (`https://bsrdevelopers.com`) for sitemap & OG tags |
| `SESSION_SECRET` | Yes | Strong 64-char random hex string (`openssl rand -hex 32`) |
| `SEED_ADMIN_EMAIL` | Initial Setup | Bootstrap Super Admin email (remove/rotate after first seed) |
| `SEED_ADMIN_PASSWORD` | Initial Setup | Strong initial Super Admin password |
| `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_BASE_URL` | Recommended | Cloud image & brochure uploads |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Optional | Enhanced Google Maps integration |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional | Transactional email & password resets |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Google Analytics 4 |
| `GOOGLE_SITE_VERIFICATION` | Optional | Google Search Console verification meta tag |

---

## 3. Database Migration & Initial Production Bootstrap

```bash
# 1. Generate Prisma Client
npx prisma generate

# 2. Apply schema to production PostgreSQL
npx prisma migrate deploy
# (or `npx prisma db push` for initial schema creation)

# 3. Seed Roles, Permissions, Categories, Services & initial Super Admin
npm run db:seed
```

After logging in as Super Admin at `/admin/login`:
1. Remove or unpublish `(Sample)` listings and enter verified live properties.
2. Update `/admin/settings` with real company contact details.
3. Update `/admin/users` to create individual accounts for Sales Executives and Content Managers and rotate initial passwords.

---

## 4. Database Backup Configuration

Configure automated daily snapshots on your managed PostgreSQL provider, or schedule automated `pg_dump` backups:

```bash
# Daily compressed PostgreSQL backup (cron example: 02:00 AM daily)
0 2 * * * pg_dump "$DATABASE_URL" --format=custom --no-owner --file="/backups/bsr_$(date +\%Y\%m\%d).dump"

# Restore from backup
pg_restore --clean --if-exists --no-owner --dbname="$DATABASE_URL" /backups/bsr_YYYYMMDD.dump
```

---

## 5. Security Hardening Summary

- **Separate Session Domains:** Admin sessions (`bsr_admin_session`) and Customer sessions (`bsr_customer_session`) are stored in separate PostgreSQL tables with HMAC-SHA256 hashed opaque tokens and HTTP-only, SameSite=Lax, Secure cookies.
- **RBAC Enforcement:** Every Admin API route enforces granular role permissions server-side (`401`/`403`) independent of UI visibility.
- **File Upload Validation:** Server validates MIME type, extension, max file size, and binary magic bytes (JPEG, PNG, WebP, PDF) before storing files.
- **Spam & Brute-Force Protection:** Sliding-window IP rate limiting + hidden honeypot fields on enquiry, site visit, and authentication endpoints.
- **HTTP Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, and `Permissions-Policy` configured in `next.config.ts`.
- **Audit Logging:** Login, logout, property CRUD, project CRUD, lead updates, site visit updates, setting modifications, and user changes are recorded in `AuditLog`.
