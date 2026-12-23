# BSR Developers — Real Estate Website & Property Management Platform

**Brand Tagline:** Keys to Your Dream Home  
**Business Categories:** Ventures | Farmlands | Constructions

A full-stack, production-ready real estate platform comprising:
1. **Customer-Facing Real Estate Website** — Responsive desktop, tablet, and mobile experience matching BSR Developers' branding, sliding navigation drawer, mobile bottom bar, property search & filtering, category pages (`Plots`, `Flats`, `Houses`, `Villas`, `Farmlands`), project showcase, services, gallery, enquiry desk, site visit booking, and customer account portal.
2. **Secure Admin Dashboard & Property Management System (`/admin/login`)** — Executive KPI dashboard with live charts, property & project CRUD with dynamic category fields and file uploads, lead/enquiry pipeline with follow-up logs, site visit calendar & scheduling, CMS content/banner/gallery/testimonial/SEO managers, Excel/PDF/Print reports, role-based access control (Super Admin, Sales Executive, Content Manager), and audit trails.

---

## Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React, Recharts
- **Backend:** Next.js Route Handlers (`/api/*`), Zod Validation, Sliding-Window Rate Limiting
- **Database & ORM:** PostgreSQL + Prisma ORM (22 normalized relational models)
- **Authentication:** HTTP-only database-backed session cookies (separate customer & admin domains), `bcryptjs` password hashing, server-side RBAC
- **Storage:** AWS S3 / Cloudflare R2 via `@aws-sdk/client-s3` (with automatic validated local `/public/uploads` fallback when S3 credentials are not configured)
- **Reporting & Exports:** Real Excel (`.xlsx` via `xlsx`), PDF (`jspdf` + `jspdf-autotable`), and browser Print views

---

## Quick Start (Installation & Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and update secrets before running in production:
```bash
cp .env.example .env
```
Key variables:
- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — Cryptographically random 32+ character string
- `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD` — Initial Super Admin bootstrap credentials used only during `npm run db:seed`

### 3. Database Setup (PostgreSQL)

**Option A — Standard PostgreSQL (Recommended for Production / Staging):**  
Point `DATABASE_URL` in `.env` to your PostgreSQL 15+ instance (AWS RDS, Neon, Supabase, Render, or local PostgreSQL).

**Option B — Built-in Local PostgreSQL (Zero Docker / Zero Installer for Windows/macOS Dev):**  
Start the bundled local PostgreSQL wire-protocol server in a separate terminal:
```bash
npm run db:local
```

Then push the Prisma schema and seed initial categories, services, roles, permissions, and clearly labelled sample listings:
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 4. Start the Application
```bash
# Development
npm run dev

# Production Build & Start
npm run build
npm run start
```

- **Customer Website:** `http://localhost:3000`
- **Admin Login:** `http://localhost:3000/admin/login` (sign in with the `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` configured in `.env`)

---

## Role-Based Access Control (RBAC)

Server-side permission checks (`requireAdminApi`) protect every admin API endpoint:
- **Super Admin (`SUPER_ADMIN`):** Complete access to all modules, website settings, admin users, role management, audit logs, and reports.
- **Sales Executive (`SALES_EXECUTIVE`):** Access to Dashboard, Enquiries (leads, follow-ups, staff assignment), Site Visits, Customers, Notifications, and Sales Reports.
- **Content Manager (`CONTENT_MANAGER`):** Access to Dashboard, Property Management, Categories, Projects, Services, Banner Management, Gallery, Testimonials, Website Content, and SEO Management.

---

## Important Configuration Notes Before Going Live

1. **Company Contact & About Information:** Sign in to `/admin/settings` and `/admin/content` to enter verified BSR Developers phone numbers, WhatsApp number, email, office address, Google Maps embed URL, social links, leadership profiles, and legal notices.
2. **Replace Sample Records:** Seeded properties, projects, and testimonials are clearly labelled `(Sample)`. Edit, archive, or replace them with verified BSR Developers inventory and official approval / RERA details directly inside the Admin Panel.
3. **Optional Third-Party Services:** Configure S3/R2 storage, Google Maps JS API key, Google OAuth, SMS OTP provider, SMTP email, and Google Analytics in `.env`. Live integration status is visible inside `/admin/settings`.
# bsr
