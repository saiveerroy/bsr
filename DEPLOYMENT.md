# BSR Developers — Vercel Production Deployment Guide

This project is pre-configured for **Vercel** (`vercel.json` pinned to Mumbai `bom1` region for low latency in India, `postinstall: "prisma generate"`, and native **Vercel Blob** + **PostgreSQL** support).

---

## Step 1 — Import Your Repository in Vercel

1. Push the latest commit from `c:\bsr` to your GitHub repo (`saiveerroy/bsr`).
2. Open [vercel.com/new](https://vercel.com/new) and click **Import** on `saiveerroy/bsr`.
3. Keep the detected **Next.js** preset:
   - **Build Command:** `npm run build` (runs `prisma generate && next build`)
   - **Install Command:** `npm install`

---

## Step 2 — Connect Managed PostgreSQL (Required)

Vercel serverless functions cannot use a local filesystem database. Attach a managed PostgreSQL database:

1. In your Vercel Project, go to the **Storage** tab -> **Create Database**.
2. Choose **Neon** (recommended), **Prisma Postgres**, or **Supabase** from the Vercel Marketplace.
3. Click **Connect to Project** — Vercel automatically adds `DATABASE_URL` to your project's Environment Variables.
   - *Tip:* If your provider gives a pooled connection URL (PgBouncer / `-pooler`), make sure `?pgbouncer=true` is included in `DATABASE_URL` (Neon & Supabase pooled URLs include it automatically).

---

## Step 3 — Connect Vercel Blob Storage (Recommended for Image & PDF Uploads)

Vercel's serverless filesystem is read-only, so property images, floor plans, layout plans, and brochures must use cloud object storage:

1. In your Vercel Project, open **Storage** -> **Create Database / Store** -> **Blob**.
2. Click **Connect to Project**.
3. Vercel automatically injects `BLOB_READ_WRITE_TOKEN`. The Admin upload endpoints (`/api/upload`) detect this automatically and store all uploaded files in Vercel Blob with magic-byte validation.
   - *(Alternative: configure `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and `S3_PUBLIC_BASE_URL` for AWS S3 or Cloudflare R2.)*

---

## Step 4 — Configure Vercel Environment Variables

In **Vercel Project -> Settings -> Environment Variables**, add the following for **Production** (and Preview if desired):

| Variable | Example / Notes |
|---|---|
| `DATABASE_URL` | Auto-injected by Neon / Supabase / Prisma Postgres (must be PostgreSQL) |
| `BLOB_READ_WRITE_TOKEN` | Auto-injected by Vercel Blob (for image & brochure uploads) |
| `NEXT_PUBLIC_SITE_URL` | `https://your-project.vercel.app` (or your custom domain `https://bsrdevelopers.com`) |
| `SESSION_SECRET` | Generate a strong 64-char random secret (never reuse the placeholder) |
| `SEED_ADMIN_NAME` | `BSR Super Admin` |
| `SEED_ADMIN_EMAIL` | Your official Super Admin email |
| `SEED_ADMIN_PASSWORD` | Strong production password (min 12 chars) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | *(Optional)* Google Analytics 4 ID (`G-XXXXXXXXXX`) |
| `GOOGLE_SITE_VERIFICATION` | *(Optional)* Google Search Console token |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | *(Optional)* For automated password reset emails |

---

## Step 5 — Push Schema & Seed Your Live PostgreSQL Database (One-Time)

Once your Vercel PostgreSQL database is created, run these commands once from your local machine (`c:\bsr`) pointing to your **production** `DATABASE_URL`:

```powershell
# PowerShell — set your production PostgreSQL URL temporarily in this terminal session
$env:DATABASE_URL="YOUR_PRODUCTION_POSTGRES_URL_FROM_VERCEL"
$env:SEED_ADMIN_EMAIL="admin@yourdomain.com"
$env:SEED_ADMIN_PASSWORD="YourStrongProductionPassword!2026"

# Push all 22 tables & indexes to production PostgreSQL
npx prisma db push

# Seed RBAC roles, permissions, categories, services, and your Super Admin account
npm run db:seed
```

*(Note: If Neon gives you both a pooled `DATABASE_URL` and a `DATABASE_URL_UNPOOLED` / `DIRECT_URL`, use the unpooled/direct URL for `npx prisma db push`, and keep the pooled URL in Vercel Environment Variables.)*

---

## Step 6 — Redeploy & First Admin Login

1. Trigger a **Redeploy** in Vercel after setting environment variables and pushing the schema.
2. Open `https://your-domain.vercel.app/admin/login` and sign in with your `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.
3. Inside the Admin Panel:
   - Go to **Settings** (`/admin/settings`) -> Enter real BSR Developers phone numbers, WhatsApp, office address, Google Maps embed URL, and verify that **Vercel Blob Storage** shows `Configured`.
   - Go to **Website Content** (`/admin/content`) -> Customize About Us, leadership team, footer, and legal pages.
   - Go to **Property Management** (`/admin/properties`) -> Unpublish or replace `(Sample)` records with verified live BSR Developers properties.

---

## Database Backups

Enable automated point-in-time recovery / daily snapshots in Neon, Supabase, or Prisma Postgres. For manual backups:
```bash
pg_dump "$DATABASE_URL" --format=custom --no-owner --file="bsr_backup.dump"
```
