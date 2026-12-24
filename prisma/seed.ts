import {
  PrismaClient,
  RoleCode,
  ProjectStatus,
  PropertyStatus,
  GalleryCategory,
  MediaType,
  BannerPlacement,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_SITE_SETTINGS } from "../src/lib/site-data";
import {
  DEMO_BANNERS,
  DEMO_CATEGORIES,
  DEMO_GALLERY,
  DEMO_PROJECTS,
  DEMO_PROPERTIES,
  DEMO_SERVICES,
  DEMO_TESTIMONIALS,
} from "../src/lib/demo-data";

const prisma = new PrismaClient();

const PERMISSIONS = [
  { code: "dashboard.view", module: "Dashboard", description: "View admin dashboard overview" },
  { code: "properties.view", module: "Properties", description: "View properties" },
  { code: "properties.manage", module: "Properties", description: "Create, edit, publish, archive properties" },
  { code: "properties.delete", module: "Properties", description: "Permanently delete properties" },
  { code: "categories.manage", module: "Categories", description: "Manage property categories" },
  { code: "projects.view", module: "Projects", description: "View projects" },
  { code: "projects.manage", module: "Projects", description: "Create, edit, archive projects" },
  { code: "enquiries.view", module: "Enquiries", description: "View customer enquiries & leads" },
  { code: "enquiries.manage", module: "Enquiries", description: "Update lead status, assign staff, add follow-ups" },
  { code: "visits.view", module: "Site Visits", description: "View site visit requests" },
  { code: "visits.manage", module: "Site Visits", description: "Confirm, reschedule, complete site visits" },
  { code: "customers.view", module: "Customers", description: "View customer directory and activity" },
  { code: "services.manage", module: "Services", description: "Manage services" },
  { code: "banners.manage", module: "Banners", description: "Manage hero & promotional banners" },
  { code: "gallery.manage", module: "Gallery", description: "Manage gallery photos and videos" },
  { code: "testimonials.manage", module: "Testimonials", description: "Approve and manage customer testimonials" },
  { code: "notifications.manage", module: "Notifications", description: "View and broadcast notifications" },
  { code: "reports.view", module: "Reports", description: "View and export analytics & reports" },
  { code: "content.manage", module: "Website Content", description: "Manage About Us, Business Activities, Why Choose Us, homepage layout, legal pages" },
  { code: "seo.manage", module: "SEO", description: "Manage global SEO & analytics tags" },
  { code: "settings.manage", module: "Settings", description: "Manage company contact & integration settings" },
  { code: "users.manage", module: "Admin Users", description: "Create and manage admin users, roles & audit logs" },
];

const ROLE_PERMISSION_MAP: Record<RoleCode, string[]> = {
  SUPER_ADMIN: PERMISSIONS.map((p) => p.code),
  SALES_EXECUTIVE: [
    "dashboard.view",
    "properties.view",
    "projects.view",
    "enquiries.view",
    "enquiries.manage",
    "visits.view",
    "visits.manage",
    "customers.view",
    "notifications.manage",
    "reports.view",
  ],
  CONTENT_MANAGER: [
    "dashboard.view",
    "properties.view",
    "properties.manage",
    "categories.manage",
    "projects.view",
    "projects.manage",
    "services.manage",
    "banners.manage",
    "gallery.manage",
    "testimonials.manage",
    "content.manage",
    "seo.manage",
  ],
};

async function main() {
  console.log("[BSR Seed] Seeding Roles & Permissions...");

  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: { module: perm.module, description: perm.description },
      create: perm,
    });
  }

  const allPerms = await prisma.permission.findMany();
  const permByCode = new Map(allPerms.map((p) => [p.code, p.id]));

  const roleConfigs: Array<{ code: RoleCode; name: string; description: string }> = [
    {
      code: "SUPER_ADMIN",
      name: "Super Admin",
      description: "Complete access to all modules, settings, admin users, audit logs, and reports.",
    },
    {
      code: "SALES_EXECUTIVE",
      name: "Sales Executive",
      description: "Access to enquiries, assigned leads, customer follow-ups, site visits, and sales reports.",
    },
    {
      code: "CONTENT_MANAGER",
      name: "Content Manager",
      description: "Access to properties, categories, projects, banners, gallery, services, testimonials, content, and SEO.",
    },
  ];

  const roleIds: Record<string, string> = {};
  for (const rc of roleConfigs) {
    const role = await prisma.role.upsert({
      where: { code: rc.code },
      update: { name: rc.name, description: rc.description },
      create: rc,
    });
    roleIds[rc.code] = role.id;

    for (const permCode of ROLE_PERMISSION_MAP[rc.code]) {
      const permId = permByCode.get(permCode);
      if (!permId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permId } },
        update: {},
        create: { roleId: role.id, permissionId: permId },
      });
    }
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@bsrdevelopers.example";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe!BSR2026#";
  const adminName = process.env.SEED_ADMIN_NAME || "BSR Super Admin";

  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
  let superAdminId = existingAdmin?.id;
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const created = await prisma.adminUser.create({
      data: {
        name: adminName,
        email: adminEmail,
        passwordHash,
        phone: "9581789666",
        roleId: roleIds.SUPER_ADMIN,
        isActive: true,
      },
    });
    superAdminId = created.id;
    console.log(`[BSR Seed] Created initial Super Admin (${adminEmail}) from environment configuration.`);
  }

  const sampleStaff = [
    {
      name: "Sales Coordinator (Sample)",
      email: "sales@bsrdevelopers.example",
      roleCode: "SALES_EXECUTIVE" as RoleCode,
    },
    {
      name: "Content Manager (Sample)",
      email: "content@bsrdevelopers.example",
      roleCode: "CONTENT_MANAGER" as RoleCode,
    },
  ];

  for (const staff of sampleStaff) {
    const found = await prisma.adminUser.findUnique({ where: { email: staff.email } });
    if (!found) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await prisma.adminUser.create({
        data: {
          name: staff.name,
          email: staff.email,
          passwordHash,
          roleId: roleIds[staff.roleCode],
          isActive: true,
        },
      });
    }
  }

  console.log("[BSR Seed] Upgrading/Seeding Official BSR Developers Website Settings...");
  const existingGeneral = await prisma.websiteSetting.findUnique({ where: { key: "general" } });
  const existingGenVal = (existingGeneral?.value || {}) as Record<string, unknown>;
  const shouldUpgradePlaceholders =
    !existingGeneral ||
    existingGenVal.email === "info@bsrdevelopers.example" ||
    String(existingGenVal.officeAddress || "").includes("Configure official BSR Developers");

  const existingSectionsRow = await prisma.websiteSetting.findUnique({
    where: { key: "homepageSections" },
  });
  const existingSections = Array.isArray(existingSectionsRow?.value)
    ? (existingSectionsRow.value as Array<{ id?: string }>)
    : [];
  const shouldUpgradeSections =
    shouldUpgradePlaceholders ||
    !existingSectionsRow ||
    existingSections.some((s) => s.id === "services") ||
    !existingSections.some((s) => s.id === "activities") ||
    !existingSections.some((s) => s.id === "faq");

  const settingsEntries = [
    {
      key: "general",
      group: "GENERAL",
      description: "Official BSR Developers company details and contact metadata",
      value: {
        companyName: DEFAULT_SITE_SETTINGS.companyName,
        tagline: DEFAULT_SITE_SETTINGS.tagline,
        categoriesSubtitle: DEFAULT_SITE_SETTINGS.categoriesSubtitle,
        ownerName: DEFAULT_SITE_SETTINGS.ownerName,
        founderImageUrl: DEFAULT_SITE_SETTINGS.founderImageUrl,
        businessCategory: DEFAULT_SITE_SETTINGS.businessCategory,
        gstNumber: DEFAULT_SITE_SETTINGS.gstNumber,
        businessLocation: DEFAULT_SITE_SETTINGS.businessLocation,
        closingStatement: DEFAULT_SITE_SETTINGS.closingStatement,
        shortDescription: DEFAULT_SITE_SETTINGS.shortDescription,
        phonePrimary: DEFAULT_SITE_SETTINGS.phonePrimary,
        phoneSecondary: DEFAULT_SITE_SETTINGS.phoneSecondary,
        whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
        email: DEFAULT_SITE_SETTINGS.email,
        officeAddress: DEFAULT_SITE_SETTINGS.officeAddress,
        businessHours: DEFAULT_SITE_SETTINGS.businessHours,
        googleMapsEmbedUrl: DEFAULT_SITE_SETTINGS.googleMapsEmbedUrl,
        googleMapsLink: DEFAULT_SITE_SETTINGS.googleMapsLink,
      },
    },
    { key: "socialLinks", group: "SOCIAL", description: "Social media profiles", value: DEFAULT_SITE_SETTINGS.socialLinks },
    { key: "seo", group: "SEO", description: "Default SEO tags and verification codes", value: DEFAULT_SITE_SETTINGS.seo },
    { key: "homepageSections", group: "CONTENT", description: "Homepage section visibility and order", value: DEFAULT_SITE_SETTINGS.homepageSections },
    { key: "coreActivities", group: "CONTENT", description: "Official core business activities", value: DEFAULT_SITE_SETTINGS.coreActivities },
    { key: "faqs", group: "CONTENT", description: "Frequently Asked Questions displayed on the homepage", value: DEFAULT_SITE_SETTINGS.faqs },
    { key: "whyChooseUs", group: "CONTENT", description: "Why Choose BSR Developers trust pillars", value: DEFAULT_SITE_SETTINGS.whyChooseUs },
    { key: "aboutContent", group: "CONTENT", description: "About Us page corporate content", value: DEFAULT_SITE_SETTINGS.aboutContent },
    { key: "footerContent", group: "CONTENT", description: "Footer company summary and copyright", value: DEFAULT_SITE_SETTINGS.footerContent },
    { key: "legalContent", group: "LEGAL", description: "Privacy Policy and Terms & Conditions", value: DEFAULT_SITE_SETTINGS.legalContent },
  ];

  for (const entry of settingsEntries) {
    const shouldUpdate =
      (shouldUpgradePlaceholders && entry.key !== "socialLinks") ||
      (entry.key === "homepageSections" && shouldUpgradeSections);
    await prisma.websiteSetting.upsert({
      where: { key: entry.key },
      update: shouldUpdate ? { value: entry.value, description: entry.description } : {},
      create: entry,
    });
  }

  console.log("[BSR Seed] Seeding Property Categories...");
  const categoryMap: Record<string, string> = {};
  for (const cat of DEMO_CATEGORIES) {
    const saved = await prisma.propertyCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        coverImage: cat.coverImage,
        accentColor: cat.accentColor,
        sortOrder: cat.sortOrder,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        coverImage: cat.coverImage,
        accentColor: cat.accentColor,
        sortOrder: cat.sortOrder,
      },
    });
    categoryMap[cat.slug] = saved.id;
  }

  console.log("[BSR Seed] Seeding Amenities...");
  const amenityNames = [
    { name: "24/7 Security", icon: "ShieldCheck", category: "Security" },
    { name: "Blacktop Avenue Roads", icon: "Route", category: "Infrastructure" },
    { name: "Underground Electricity", icon: "Zap", category: "Utilities" },
    { name: "Overhead Water Tank", icon: "Droplets", category: "Utilities" },
    { name: "Landscaped Park", icon: "Trees", category: "Lifestyle" },
    { name: "Clubhouse", icon: "Building", category: "Lifestyle" },
    { name: "Swimming Pool", icon: "Waves", category: "Lifestyle" },
    { name: "Children's Play Area", icon: "Smile", category: "Lifestyle" },
    { name: "Covered Car Parking", icon: "Car", category: "Convenience" },
    { name: "Power Backup", icon: "BatteryCharging", category: "Utilities" },
    { name: "Rainwater Harvesting", icon: "CloudRain", category: "Sustainability" },
    { name: "Drip Irrigation", icon: "Sprout", category: "Farmland" },
    { name: "Perimeter Compound Wall", icon: "Fence", category: "Security" },
    { name: "CCTV Surveillance", icon: "Camera", category: "Security" },
    { name: "Elevator / Lift", icon: "ArrowUpDown", category: "Convenience" },
  ];

  const amenityMap: Record<string, string> = {};
  for (const a of amenityNames) {
    const saved = await prisma.amenity.upsert({
      where: { name: a.name },
      update: {},
      create: a,
    });
    amenityMap[a.name] = saved.id;
  }

  console.log("[BSR Seed] Seeding Hero Banners...");
  const existingBanners = await prisma.banner.count();
  if (existingBanners === 0) {
    await prisma.banner.createMany({
      data: DEMO_BANNERS.map((b) => ({
        title: b.title,
        highlightText: b.highlightText,
        subtitle: b.subtitle,
        badgeItems: b.badgeItems,
        ctaText: b.ctaText,
        ctaLink: b.ctaLink,
        secondaryCtaText: b.secondaryCtaText,
        secondaryCtaLink: b.secondaryCtaLink,
        imageUrl: b.imageUrl,
        placement: BannerPlacement.HERO,
        isActive: true,
        sortOrder: b.sortOrder,
      })),
    });
  } else if (shouldUpgradePlaceholders) {
    await prisma.banner.deleteMany({ where: { placement: BannerPlacement.HERO } });
    await prisma.banner.createMany({
      data: DEMO_BANNERS.map((b) => ({
        title: b.title,
        highlightText: b.highlightText,
        subtitle: b.subtitle,
        badgeItems: b.badgeItems,
        ctaText: b.ctaText,
        ctaLink: b.ctaLink,
        secondaryCtaText: b.secondaryCtaText,
        secondaryCtaLink: b.secondaryCtaLink,
        imageUrl: b.imageUrl,
        placement: BannerPlacement.HERO,
        isActive: true,
        sortOrder: b.sortOrder,
      })),
    });
  }

  console.log("[BSR Seed] Seeding Official Business Activity Services...");
  for (const svc of DEMO_SERVICES) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: shouldUpgradePlaceholders
        ? {
            title: svc.title,
            shortDescription: svc.shortDescription,
            fullDescription: svc.fullDescription,
            features: svc.features,
            imageUrl: svc.imageUrl,
            icon: svc.icon,
            sortOrder: svc.sortOrder,
          }
        : {},
      create: {
        title: svc.title,
        slug: svc.slug,
        shortDescription: svc.shortDescription,
        fullDescription: svc.fullDescription,
        features: svc.features,
        imageUrl: svc.imageUrl,
        icon: svc.icon,
        sortOrder: svc.sortOrder,
        isActive: true,
        isFeatured: true,
      },
    });
  }

  console.log("[BSR Seed] Seeding Sample Projects...");
  const projectMap: Record<string, string> = {};
  for (const proj of DEMO_PROJECTS) {
    const saved = await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: {
        name: proj.name,
        slug: proj.slug,
        category: proj.category,
        location: proj.location,
        fullAddress: proj.fullAddress,
        description: proj.description,
        status: proj.status as ProjectStatus,
        progressPercentage: proj.progressPercentage,
        bannerImage: proj.bannerImage,
        galleryImages: proj.galleryImages,
        amenities: proj.amenities,
        isFeatured: proj.isFeatured,
        isPublished: true,
      },
    });
    projectMap[proj.slug] = saved.id;
  }

  console.log("[BSR Seed] Seeding 8 Clearly Labelled Initial Sample Properties...");
  for (const prop of DEMO_PROPERTIES) {
    const existing = await prisma.property.findUnique({
      where: { slug: prop.slug },
      include: { images: true },
    });
    if (existing) {
      if (existing.images.length < 2 && prop.images.length > 0) {
        const existingUrls = new Set(existing.images.map((i) => i.url));
        const missing = prop.images.filter((img) => !existingUrls.has(img.url));
        if (missing.length > 0) {
          await prisma.propertyImage.createMany({
            data: missing.map((img, idx) => ({
              propertyId: existing.id,
              url: img.url,
              alt: img.alt,
              isPrimary: false,
              sortOrder: existing.images.length + idx + 1,
            })),
          });
        }
      }
      continue;
    }

    await prisma.property.create({
      data: {
        title: prop.title,
        slug: prop.slug,
        categoryId: categoryMap[prop.category.slug],
        projectId: prop.project ? projectMap[prop.project.slug] ?? null : null,
        projectName: prop.projectName,
        location: prop.location,
        fullAddress: prop.fullAddress,
        price: prop.price,
        originalPrice: prop.originalPrice,
        discountedPrice: prop.discountedPrice,
        pricingMode: prop.pricingMode,
        isNegotiable: prop.isNegotiable,
        priceOnRequest: prop.priceOnRequest,
        specialOfferLabel: prop.specialOfferLabel,
        priceUnit: prop.priceUnit,
        area: prop.area,
        areaUnit: prop.areaUnit,
        facing: prop.facing,
        bedrooms: prop.bedrooms ?? null,
        bathrooms: prop.bathrooms ?? null,
        floors: prop.floors ?? null,
        parking: prop.parking ?? null,
        availableUnits: prop.availableUnits,
        totalUnits: prop.totalUnits ?? null,
        possessionDate: prop.possessionDate ?? null,
        constructionStatus: prop.constructionStatus ?? null,
        approvalDetails: prop.approvalDetails,
        reraNumber: prop.reraNumber ?? null,
        overview: prop.overview,
        description: prop.description,
        specifications: prop.specifications,
        nearbyLandmarks: prop.nearbyLandmarks,
        categoryDetails: prop.categoryDetails,
        customVariations: prop.customVariations,
        status: prop.status as PropertyStatus,
        isPublished: true,
        isFeatured: prop.isFeatured,
        isArchived: false,
        seoTitle: `${prop.title} | BSR Developers`,
        seoDescription: prop.overview,
        createdById: superAdminId || null,
        images: {
          create: prop.images.map((img) => ({
            url: img.url,
            alt: img.alt,
            isPrimary: img.isPrimary,
            sortOrder: img.sortOrder,
          })),
        },
        amenities: {
          create: prop.amenities
            .filter((a) => Boolean(amenityMap[a.amenity.name]))
            .map((a) => ({ amenityId: amenityMap[a.amenity.name] })),
        },
      },
    });
  }

  console.log("[BSR Seed] Seeding Gallery Items...");
  const galleryCount = await prisma.galleryItem.count();
  if (galleryCount === 0) {
    await prisma.galleryItem.createMany({
      data: DEMO_GALLERY.map((g, idx) => ({
        title: g.title,
        description: g.description,
        category: g.category as GalleryCategory,
        mediaType: g.mediaType as MediaType,
        url: g.url,
        projectName: g.projectName,
        location: g.location,
        sortOrder: idx + 1,
      })),
    });
  }

  console.log("[BSR Seed] Seeding Sample Testimonial Slots...");
  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    await prisma.testimonial.createMany({
      data: DEMO_TESTIMONIALS.map((t, idx) => ({
        customerName: t.customerName,
        customerRole: t.customerRole,
        location: t.location,
        rating: t.rating,
        content: t.content,
        isApproved: true,
        isFeatured: true,
        sortOrder: idx + 1,
      })),
    });
  }

  console.log("[BSR Seed] Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("[BSR Seed] Failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
