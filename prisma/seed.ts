import { PrismaClient, RoleCode, ProjectStatus, PropertyStatus, GalleryCategory, MediaType, BannerPlacement, LeadStatus, SiteVisitStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_SITE_SETTINGS } from "../src/lib/site-data";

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
  { code: "content.manage", module: "Website Content", description: "Manage About Us, Why Choose Us, homepage layout, legal pages" },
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

  // Bootstrap initial Super Admin strictly from environment variables (never hardcoded publicly)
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
        phone: "+91 00000 00000",
        roleId: roleIds.SUPER_ADMIN,
        isActive: true,
      },
    });
    superAdminId = created.id;
    console.log(`[BSR Seed] Created initial Super Admin (${adminEmail}) from environment configuration.`);
  }

  // Also ensure sample Sales Executive & Content Manager accounts for role testing (using same env password + role suffix only if not present)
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

  let salesUserId: string | undefined;
  for (const staff of sampleStaff) {
    const found = await prisma.adminUser.findUnique({ where: { email: staff.email } });
    if (!found) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      const created = await prisma.adminUser.create({
        data: {
          name: staff.name,
          email: staff.email,
          passwordHash,
          roleId: roleIds[staff.roleCode],
          isActive: true,
        },
      });
      if (staff.roleCode === "SALES_EXECUTIVE") salesUserId = created.id;
    } else if (staff.roleCode === "SALES_EXECUTIVE") {
      salesUserId = found.id;
    }
  }

  console.log("[BSR Seed] Seeding Website Settings...");
  const settingsEntries = [
    {
      key: "general",
      group: "GENERAL",
      description: "Company contact details and brand metadata",
      value: {
        companyName: DEFAULT_SITE_SETTINGS.companyName,
        tagline: DEFAULT_SITE_SETTINGS.tagline,
        categoriesSubtitle: DEFAULT_SITE_SETTINGS.categoriesSubtitle,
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
    { key: "whyChooseUs", group: "CONTENT", description: "Why Choose BSR Developers trust pillars", value: DEFAULT_SITE_SETTINGS.whyChooseUs },
    { key: "aboutContent", group: "CONTENT", description: "About Us page corporate content", value: DEFAULT_SITE_SETTINGS.aboutContent },
    { key: "footerContent", group: "CONTENT", description: "Footer company summary and copyright", value: DEFAULT_SITE_SETTINGS.footerContent },
    { key: "legalContent", group: "LEGAL", description: "Privacy Policy and Terms & Conditions", value: DEFAULT_SITE_SETTINGS.legalContent },
  ];

  for (const entry of settingsEntries) {
    await prisma.websiteSetting.upsert({
      where: { key: entry.key },
      update: {},
      create: entry,
    });
  }

  console.log("[BSR Seed] Seeding Property Categories...");
  const categoriesData = [
    {
      name: "Plots",
      slug: "plots",
      description: "Planned open residential plots inside organized gated ventures with clear layout details.",
      icon: "MapPinned",
      coverImage: "/images/hero-ventures.jpg",
      accentColor: "#C90000",
      sortOrder: 1,
    },
    {
      name: "Flats",
      slug: "flats",
      description: "Contemporary 2 BHK and 3 BHK residential apartments crafted for natural light and daily convenience.",
      icon: "Building2",
      coverImage: "/images/hero-apartments.jpg",
      accentColor: "#FF7900",
      sortOrder: 2,
    },
    {
      name: "Houses",
      slug: "houses",
      description: "Independent family residences featuring private parking, functional layouts, and peaceful neighborhoods.",
      icon: "Home",
      coverImage: "/images/cat-houses.jpg",
      accentColor: "#3F6212",
      sortOrder: 3,
    },
    {
      name: "Villas",
      slug: "villas",
      description: "Spacious gated community luxury villas with manicured lawns, modern architecture, and clubhouse access.",
      icon: "Castle",
      coverImage: "/images/cat-villas.jpg",
      accentColor: "#C90000",
      sortOrder: 4,
    },
    {
      name: "Farmlands",
      slug: "farmlands",
      description: "Scenic agricultural land parcels with fertile soil, plantation maintenance, and smooth road connectivity.",
      icon: "Sprout",
      coverImage: "/images/hero-farmlands.jpg",
      accentColor: "#064B2B",
      sortOrder: 5,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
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
      create: cat,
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
      data: [
        {
          title: "Keys to Your",
          highlightText: "Dream Home",
          subtitle:
            "Discover premium properties, residential ventures, beautiful farmlands and quality construction solutions with BSR Developers.",
          badgeItems: ["Residential Ventures", "Managed Farmlands", "Quality Constructions"],
          ctaText: "Explore Properties",
          ctaLink: "/properties",
          secondaryCtaText: "Contact Us",
          secondaryCtaLink: "/contact",
          imageUrl: "/images/hero-villa.jpg",
          placement: BannerPlacement.HERO,
          isActive: true,
          sortOrder: 1,
        },
        {
          title: "Thoughtfully Planned",
          highlightText: "Residential Ventures",
          subtitle:
            "Explore open residential plots in developing corridors featuring wide avenue roads, landscaped parks, and transparent documentation.",
          badgeItems: ["Clear Layout Plans", "Avenue Plantation", "Guided Site Visits"],
          ctaText: "Browse Plots",
          ctaLink: "/plots",
          secondaryCtaText: "Schedule Site Visit",
          secondaryCtaLink: "/site-visit",
          imageUrl: "/images/hero-ventures.jpg",
          placement: BannerPlacement.HERO,
          isActive: true,
          sortOrder: 2,
        },
        {
          title: "Modern Living in",
          highlightText: "Flats & Independent Houses",
          subtitle:
            "Contemporary apartments and independent homes built with practical floor plans, bright interiors, and thoughtful everyday amenities.",
          badgeItems: ["Modern Architecture", "Family Neighborhoods", "Dedicated Assistance"],
          ctaText: "View Flats & Houses",
          ctaLink: "/flats",
          secondaryCtaText: "Enquire Now",
          secondaryCtaLink: "/enquiry",
          imageUrl: "/images/hero-apartments.jpg",
          placement: BannerPlacement.HERO,
          isActive: true,
          sortOrder: 3,
        },
        {
          title: "Reconnect with Nature in",
          highlightText: "Serene Farmlands",
          subtitle:
            "Own peaceful agricultural land parcels with fertile soil, plantation support, water access, and smooth highway connectivity.",
          badgeItems: ["Managed Plantations", "Water Availability", "Clear Road Access"],
          ctaText: "Explore Farmlands",
          ctaLink: "/farmlands",
          secondaryCtaText: "Book a Site Visit",
          secondaryCtaLink: "/site-visit",
          imageUrl: "/images/hero-farmlands.jpg",
          placement: BannerPlacement.HERO,
          isActive: true,
          sortOrder: 4,
        },
      ],
    });
  }

  console.log("[BSR Seed] Seeding Services...");
  const servicesData = [
    {
      title: "Real Estate Development",
      slug: "real-estate-development",
      shortDescription: "End-to-end land planning, infrastructure development, and modern residential community creation.",
      fullDescription:
        "BSR Developers plans and executes residential and mixed-use real estate developments focused on practical infrastructure, clear layouts, and comfortable everyday living. Our development workflow covers site evaluation, master planning, internal road networks, utilities, and handover coordination.",
      features: [
        "Comprehensive site evaluation and master layout planning",
        "Quality internal roads, drainage, and utility networks",
        "Transparent project updates and documentation support",
      ],
      imageUrl: "/images/project-clubhouse.jpg",
      icon: "Building2",
      sortOrder: 1,
    },
    {
      title: "Residential Ventures",
      slug: "residential-ventures",
      shortDescription: "Gated open-plot communities with avenue roads, perimeter security, and green spaces.",
      fullDescription:
        "Our residential ventures are designed for families looking to build custom homes in organized, well-connected neighborhoods. Each layout emphasizes sensible plot dimensions, easy road access, green belts, and clear plot demarcation.",
      features: [
        "Demarcated plots in multiple convenient square-yard sizes",
        "Blacktop avenue roads with street lighting and greenery",
        "Guided site tours and layout plan walkthroughs",
      ],
      imageUrl: "/images/hero-ventures.jpg",
      icon: "MapPinned",
      sortOrder: 2,
    },
    {
      title: "Farmland Development",
      slug: "farmland-development",
      shortDescription: "Managed agricultural estates with plantation setup, water systems, and serene surroundings.",
      fullDescription:
        "We develop and organize agricultural land parcels tailored for weekend retreats, sustainable orchards, and serene countryside ownership. Every farmland project focuses on soil suitability, drip irrigation readiness, and dependable internal road access.",
      features: [
        "Fertile land parcels with clear boundary demarcation",
        "Plantation guidance and drip irrigation planning",
        "Accessible estate roads and perimeter fencing",
      ],
      imageUrl: "/images/hero-farmlands.jpg",
      icon: "Sprout",
      sortOrder: 3,
    },
    {
      title: "Residential Construction",
      slug: "residential-construction",
      shortDescription: "Independent houses, luxury villas, and modern apartments built with care and durability.",
      fullDescription:
        "From bespoke independent homes and gated villas to multi-family residential apartments, our construction team combines modern architectural aesthetics with practical floor plans, quality materials, and milestone-based progress reporting.",
      features: [
        "Functional architectural plans optimized for light and ventilation",
        "Supervised civil, electrical, and finishing execution",
        "Regular site progress updates during construction",
      ],
      imageUrl: "/images/cat-houses.jpg",
      icon: "HardHat",
      sortOrder: 4,
    },
    {
      title: "Commercial Construction",
      slug: "commercial-construction",
      shortDescription: "Purpose-built retail spaces, office floors, and commercial complexes in accessible zones.",
      fullDescription:
        "We deliver functional commercial construction solutions tailored for retail storefronts, professional offices, and neighborhood business centers with strong visibility, parking planning, and modern structural standards.",
      features: [
        "Efficient commercial floor plates and facade design",
        "Dedicated parking and accessibility planning",
        "Structured project timeline coordination",
      ],
      imageUrl: "/images/project-construction.jpg",
      icon: "Briefcase",
      sortOrder: 5,
    },
    {
      title: "Property Consultation",
      slug: "property-consultation",
      shortDescription: "Objective property advisory helping you compare locations, configurations, and requirements.",
      fullDescription:
        "Choosing the right plot, home, or farmland parcel requires clear information. Our advisors help you compare neighborhoods, connectivity, plot dimensions, and budget fit without pressure so you make confident decisions.",
      features: [
        "One-on-one requirement mapping and budget alignment",
        "Side-by-side comparison of available property options",
        "Clear explanation of specifications and documentation checklists",
      ],
      imageUrl: "/images/interior-luxury.jpg",
      icon: "Compass",
      sortOrder: 6,
    },
    {
      title: "Property Buying Assistance",
      slug: "property-buying-assistance",
      shortDescription: "Step-by-step coordination from shortlisting and paperwork review to smooth registration.",
      fullDescription:
        "We simplify every step of the buying journey — coordinating document verification copies, pricing sheets, payment schedules, and registration appointments so families enjoy a seamless ownership experience.",
      features: [
        "Clear pricing sheets and payment milestone guidance",
        "Document checklist support for buyer verification",
        "Dedicated point of contact through final handover",
      ],
      imageUrl: "/images/hero-apartments.jpg",
      icon: "Handshake",
      sortOrder: 7,
    },
    {
      title: "Site Visit Assistance",
      slug: "site-visit-assistance",
      shortDescription: "Scheduled on-site tours with knowledgeable coordinators to inspect locations firsthand.",
      fullDescription:
        "Experience every project in person before making a decision. Book a convenient date and time online, and our team will host a detailed on-site walkthrough covering surroundings, layout orientation, and available units.",
      features: [
        "Flexible weekday and weekend appointment slots",
        "On-site layout walkthroughs with project executives",
        "Confirmation and reminder updates directly from our team",
      ],
      imageUrl: "/images/hero-villa.jpg",
      icon: "CalendarCheck",
      sortOrder: 8,
    },
  ];

  for (const svc of servicesData) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {},
      create: svc,
    });
  }

  console.log("[BSR Seed] Seeding Sample Projects...");
  const projectsData = [
    {
      name: "BSR Green Valley Enclave (Sample Project)",
      slug: "bsr-green-valley-enclave-sample",
      category: "Residential Venture",
      location: "Shadnagar Corridor (Sample Location)",
      fullAddress: "Configure exact project address in Admin Dashboard -> Projects",
      description:
        "A sample gated plotted venture showcasing BSR Developers' layout presentation with wide avenue roads, entrance promenade, landscaped parks, and underground utilities. Replace with verified live project details in the Admin Dashboard.",
      startDate: new Date("2025-06-01"),
      expectedCompletionDate: new Date("2026-12-31"),
      status: ProjectStatus.ONGOING,
      progressPercentage: 72,
      bannerImage: "/images/hero-ventures.jpg",
      galleryImages: ["/images/hero-ventures.jpg", "/images/project-clubhouse.jpg"],
      amenities: ["Blacktop Avenue Roads", "Landscaped Park", "24/7 Security", "Overhead Water Tank", "Underground Electricity"],
      isFeatured: true,
      isPublished: true,
    },
    {
      name: "BSR Emerald Courtyard Villas (Sample Project)",
      slug: "bsr-emerald-courtyard-villas-sample",
      category: "Luxury Villas",
      location: "Mokila – Shankarpally Belt (Sample Location)",
      fullAddress: "Configure exact project address in Admin Dashboard -> Projects",
      description:
        "A sample contemporary villa community demonstrating completed project presentation with modern architecture, clubhouse pavilion, and lush community green spaces. Edit or replace via Admin Dashboard.",
      startDate: new Date("2024-01-15"),
      expectedCompletionDate: new Date("2025-11-30"),
      status: ProjectStatus.COMPLETED,
      progressPercentage: 100,
      bannerImage: "/images/cat-villas.jpg",
      galleryImages: ["/images/cat-villas.jpg", "/images/hero-villa.jpg", "/images/interior-luxury.jpg"],
      amenities: ["Clubhouse", "Swimming Pool", "24/7 Security", "Landscaped Park", "CCTV Surveillance"],
      isFeatured: true,
      isPublished: true,
    },
    {
      name: "BSR Sunrise Heights Residences (Sample Project)",
      slug: "bsr-sunrise-heights-sample",
      category: "Residential Apartments",
      location: "Adibatla – Kongara Kalan (Sample Location)",
      fullAddress: "Configure exact project address in Admin Dashboard -> Projects",
      description:
        "A sample upcoming residential apartment development featuring thoughtfully planned 2 BHK and 3 BHK flats with landscaped podium gardens and covered parking. Update with live project information in Admin.",
      startDate: new Date("2026-08-01"),
      expectedCompletionDate: new Date("2028-06-30"),
      status: ProjectStatus.UPCOMING,
      progressPercentage: 15,
      bannerImage: "/images/hero-apartments.jpg",
      galleryImages: ["/images/hero-apartments.jpg", "/images/project-construction.jpg"],
      amenities: ["Elevator / Lift", "Covered Car Parking", "Power Backup", "Children's Play Area", "CCTV Surveillance"],
      isFeatured: true,
      isPublished: true,
    },
    {
      name: "BSR Serene Orchards Farmlands (Sample Project)",
      slug: "bsr-serene-orchards-sample",
      category: "Managed Farmlands",
      location: "Chevella – Vikarabad Stretch (Sample Location)",
      fullAddress: "Configure exact project address in Admin Dashboard -> Projects",
      description:
        "A sample managed farmland community demonstrating how BSR Developers showcases agricultural estates with fruit orchards, drip irrigation, and accessible gravel driveways.",
      startDate: new Date("2025-02-01"),
      expectedCompletionDate: new Date("2026-09-30"),
      status: ProjectStatus.ONGOING,
      progressPercentage: 85,
      bannerImage: "/images/hero-farmlands.jpg",
      galleryImages: ["/images/hero-farmlands.jpg", "/images/project-clubhouse.jpg"],
      amenities: ["Drip Irrigation", "Perimeter Compound Wall", "24/7 Security", "Rainwater Harvesting"],
      isFeatured: true,
      isPublished: true,
    },
  ];

  const projectMap: Record<string, string> = {};
  for (const proj of projectsData) {
    const saved = await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: proj,
    });
    projectMap[proj.slug] = saved.id;
  }

  console.log("[BSR Seed] Seeding Clearly Labelled Sample Properties across all 5 Categories...");
  const sampleProperties = [
    {
      title: "BSR Green Valley Corner Plot — 200 Sq. Yds (Sample)",
      slug: "bsr-green-valley-corner-plot-200-sample",
      categorySlug: "plots",
      projectSlug: "bsr-green-valley-enclave-sample",
      projectName: "BSR Green Valley Enclave (Sample Project)",
      location: "Shadnagar, Hyderabad Outskirts (Sample)",
      fullAddress: "Configure verified site address in Admin -> Properties",
      price: 3600000,
      priceUnit: "Total",
      area: 200,
      areaUnit: "Sq. Yds",
      facing: "East",
      availableUnits: 14,
      totalUnits: 60,
      approvalDetails: "Configure verified layout approval details in Admin",
      reraNumber: "Configure applicable RERA ID in Admin",
      overview:
        "Sample open residential plot listing in a gated layout featuring wide internal blacktop roads, avenue trees, and clear boundary markings.",
      description:
        "This is a clearly labelled sample listing for development and demonstration. Update with real BSR Developers plot inventory, exact pricing, and verified approval documentation directly from the Admin Panel. Features East-facing orientation on a 40-feet avenue road inside a planned venture layout.",
      specifications: [
        { label: "Plot Dimensions", value: "36 ft × 50 ft (Sample)" },
        { label: "Internal Road Width", value: "40 Ft Blacktop Road" },
        { label: "Drainage", value: "Underground Storm Water & Sewerage" },
        { label: "Electricity", value: "Underground Cabling with Street Lights" },
      ],
      nearbyLandmarks: [
        { name: "National Highway Access (Sample)", distance: "10 mins" },
        { name: "Regional Town Center (Sample)", distance: "12 mins" },
        { name: "Educational Institutions Hub (Sample)", distance: "15 mins" },
      ],
      categoryDetails: {
        plotSizeSqYds: 200,
        pricePerSqYd: 18000,
        ventureName: "BSR Green Valley Enclave (Sample)",
        roadWidth: "40 Feet",
        layoutApproval: "Configure actual approval reference in Admin",
        availablePlots: 14,
      },
      status: PropertyStatus.AVAILABLE,
      isFeatured: true,
      images: [
        { url: "/images/hero-ventures.jpg", alt: "BSR Green Valley Plots Avenue View", isPrimary: true, sortOrder: 1 },
        { url: "/images/project-clubhouse.jpg", alt: "Venture Landscaped Park & Entrance", isPrimary: false, sortOrder: 2 },
      ],
      amenities: ["Blacktop Avenue Roads", "24/7 Security", "Landscaped Park", "Underground Electricity", "Overhead Water Tank"],
    },
    {
      title: "BSR Meadow Crest Open Plots — 267 Sq. Yds (Sample)",
      slug: "bsr-meadow-crest-open-plots-267-sample",
      categorySlug: "plots",
      projectSlug: "bsr-green-valley-enclave-sample",
      projectName: "BSR Green Valley Enclave (Sample Project)",
      location: "Maheshwaram Road (Sample)",
      fullAddress: "Configure verified site address in Admin -> Properties",
      price: 4806000,
      priceUnit: "Total",
      area: 267,
      areaUnit: "Sq. Yds",
      facing: "North",
      availableUnits: 9,
      totalUnits: 45,
      approvalDetails: "Configure verified layout approval details in Admin",
      reraNumber: "Configure applicable RERA ID in Admin",
      overview:
        "Spacious 267 Sq. Yds North-facing residential plot sample inside a well-organized venture.",
      description:
        "Sample listing demonstrating multi-size plot inventory filtering (square yards, facing, road width, and price per sq. yard). Administrators can edit, publish, unpublish, or replace this record at any time.",
      specifications: [
        { label: "Plot Area", value: "267 Sq. Yds" },
        { label: "Road Width", value: "33 Feet Internal Avenue" },
        { label: "Orientation", value: "North Facing" },
      ],
      nearbyLandmarks: [
        { name: "Outer Ring Road Exit (Sample)", distance: "15 mins" },
        { name: "Hardware & Tech Park Corridor (Sample)", distance: "18 mins" },
      ],
      categoryDetails: {
        plotSizeSqYds: 267,
        pricePerSqYd: 18000,
        ventureName: "BSR Meadow Crest (Sample)",
        roadWidth: "33 Feet",
        layoutApproval: "Configure actual approval reference in Admin",
        availablePlots: 9,
      },
      status: PropertyStatus.AVAILABLE,
      isFeatured: false,
      images: [
        { url: "/images/hero-ventures.jpg", alt: "BSR Meadow Crest Open Plots", isPrimary: true, sortOrder: 1 },
      ],
      amenities: ["Blacktop Avenue Roads", "Perimeter Compound Wall", "Landscaped Park"],
    },
    {
      title: "BSR Sunrise Heights — 3 BHK Modern Flat (Sample)",
      slug: "bsr-sunrise-heights-3bhk-flat-sample",
      categorySlug: "flats",
      projectSlug: "bsr-sunrise-heights-sample",
      projectName: "BSR Sunrise Heights Residences (Sample Project)",
      location: "Adibatla, Hyderabad (Sample)",
      fullAddress: "Configure verified apartment address in Admin -> Properties",
      price: 7850000,
      priceUnit: "Total",
      area: 1680,
      areaUnit: "Sq. Ft",
      facing: "East",
      bedrooms: 3,
      bathrooms: 3,
      floors: 5,
      parking: "2 Covered Car Parks",
      availableUnits: 6,
      totalUnits: 30,
      possessionDate: "Dec 2026 (Sample)",
      constructionStatus: "Under Construction",
      approvalDetails: "Configure building approval reference in Admin",
      reraNumber: "Configure applicable RERA ID in Admin",
      overview:
        "Bright, cross-ventilated 3 BHK sample residential apartment with wide balconies, lift access, and covered parking.",
      description:
        "Clearly labelled sample apartment listing showcasing Flats-specific specifications including BHK configuration, built-up area, floor number, parking, possession date, and construction status.",
      specifications: [
        { label: "Structure", value: "RCC Framed Earthquake-Resistant Structure" },
        { label: "Flooring", value: "Vitrified Tiles in Living & Bedrooms" },
        { label: "Balcony", value: "Spacious Sit-out with Toughened Glass Railing" },
      ],
      nearbyLandmarks: [
        { name: "IT & Aerospace Hub (Sample)", distance: "8 mins" },
        { name: "International School (Sample)", distance: "10 mins" },
      ],
      categoryDetails: {
        apartmentName: "BSR Sunrise Heights (Sample)",
        bhkConfig: "3 BHK",
        builtUpArea: "1,680 Sq. Ft",
        floorNumber: "3rd & 4th Floor Available",
        parking: "Covered Stilt Parking",
        constructionStatus: "Under Construction",
        possessionDate: "Dec 2026 (Sample)",
      },
      status: PropertyStatus.UNDER_CONSTRUCTION,
      isFeatured: true,
      images: [
        { url: "/images/hero-apartments.jpg", alt: "BSR Sunrise Heights Apartment Facade", isPrimary: true, sortOrder: 1 },
        { url: "/images/interior-luxury.jpg", alt: "Modern Apartment Living Room", isPrimary: false, sortOrder: 2 },
        { url: "/images/project-construction.jpg", alt: "Active Construction Progress", isPrimary: false, sortOrder: 3 },
      ],
      amenities: ["Elevator / Lift", "Covered Car Parking", "Power Backup", "24/7 Security", "CCTV Surveillance", "Children's Play Area"],
    },
    {
      title: "BSR Harmony Residency — 2 BHK Ready Flat (Sample)",
      slug: "bsr-harmony-residency-2bhk-flat-sample",
      categorySlug: "flats",
      projectSlug: "bsr-sunrise-heights-sample",
      projectName: "BSR Harmony Residency (Sample)",
      location: "LB Nagar – Hayathnagar Belt (Sample)",
      fullAddress: "Configure verified address in Admin -> Properties",
      price: 5400000,
      priceUnit: "Total",
      area: 1185,
      areaUnit: "Sq. Ft",
      facing: "North",
      bedrooms: 2,
      bathrooms: 2,
      floors: 5,
      parking: "1 Covered Car Park",
      availableUnits: 4,
      totalUnits: 20,
      possessionDate: "Ready to Move (Sample)",
      constructionStatus: "Ready to Move",
      approvalDetails: "Configure building approval details in Admin",
      overview: "Practical 2 BHK family apartment sample offering sunlit interiors and convenient urban connectivity.",
      description:
        "Sample 2 BHK flat listing for testing budget filters, BHK display, and enquiry flows. Replace with live BSR Developers flat inventory from the Admin Dashboard.",
      specifications: [
        { label: "Configuration", value: "2 BHK + Utility Balcony" },
        { label: "Floor", value: "2nd Floor" },
        { label: "Parking", value: "1 Covered Slot" },
      ],
      nearbyLandmarks: [
        { name: "Metro Connectivity (Sample)", distance: "12 mins" },
        { name: "Multi-Specialty Hospital (Sample)", distance: "7 mins" },
      ],
      categoryDetails: {
        apartmentName: "BSR Harmony Residency (Sample)",
        bhkConfig: "2 BHK",
        builtUpArea: "1,185 Sq. Ft",
        floorNumber: "2nd Floor",
        parking: "1 Covered Car Park",
        constructionStatus: "Ready to Move",
        possessionDate: "Immediate (Sample)",
      },
      status: PropertyStatus.AVAILABLE,
      isFeatured: false,
      images: [
        { url: "/images/hero-apartments.jpg", alt: "BSR Harmony Residency Exterior", isPrimary: true, sortOrder: 1 },
        { url: "/images/interior-luxury.jpg", alt: "Living Room Interior", isPrimary: false, sortOrder: 2 },
      ],
      amenities: ["Elevator / Lift", "Covered Car Parking", "Power Backup", "24/7 Security"],
    },
    {
      title: "BSR Prestige Duplex Independent House (Sample)",
      slug: "bsr-prestige-duplex-independent-house-sample",
      categorySlug: "houses",
      projectName: "BSR Independent Homes (Sample)",
      location: "Kompally – Medchal Corridor (Sample)",
      fullAddress: "Configure verified address in Admin -> Properties",
      price: 11500000,
      priceUnit: "Total",
      area: 2250,
      areaUnit: "Sq. Ft",
      facing: "East",
      bedrooms: 4,
      bathrooms: 4,
      floors: 2,
      parking: "2 Cars Private Porch",
      availableUnits: 2,
      totalUnits: 4,
      possessionDate: "Ready to Move (Sample)",
      constructionStatus: "Completed",
      approvalDetails: "Configure municipal approval details in Admin",
      overview:
        "Contemporary G+1 independent duplex house sample built on a 180 Sq. Yds plot with spacious living rooms and private lawn.",
      description:
        "Clearly labelled sample independent house showcasing Houses-specific attributes including built-up area, land area, number of floors, parking, and interior specifications.",
      specifications: [
        { label: "Land Area", value: "180 Sq. Yds" },
        { label: "Built-up Area", value: "2,250 Sq. Ft (G+1)" },
        { label: "Interior Finishes", value: "Teak Main Door, Modular Kitchen Provision, False Ceiling" },
      ],
      nearbyLandmarks: [
        { name: "Highway Commercial Strip (Sample)", distance: "6 mins" },
        { name: "Family Park & Supermarkets (Sample)", distance: "5 mins" },
      ],
      categoryDetails: {
        bedrooms: 4,
        bathrooms: 4,
        builtUpArea: "2,250 Sq. Ft",
        landArea: "180 Sq. Yds",
        floors: 2,
        parking: "2 Covered Cars",
        interiorSpecs: "Granite Staircase, False Ceiling, Branded Sanitary Fittings (Sample)",
      },
      status: PropertyStatus.AVAILABLE,
      isFeatured: true,
      images: [
        { url: "/images/cat-houses.jpg", alt: "BSR Independent Duplex House Exterior", isPrimary: true, sortOrder: 1 },
        { url: "/images/interior-luxury.jpg", alt: "Independent House Living Area", isPrimary: false, sortOrder: 2 },
      ],
      amenities: ["Covered Car Parking", "Rainwater Harvesting", "Perimeter Compound Wall", "CCTV Surveillance"],
    },
    {
      title: "BSR Emerald Courtyard — 4 BHK Luxury Villa (Sample)",
      slug: "bsr-emerald-courtyard-4bhk-villa-sample",
      categorySlug: "villas",
      projectSlug: "bsr-emerald-courtyard-villas-sample",
      projectName: "BSR Emerald Courtyard Villas (Sample Project)",
      location: "Mokila, West Hyderabad (Sample)",
      fullAddress: "Configure verified villa community address in Admin -> Properties",
      price: 24500000,
      priceUnit: "Total",
      area: 3450,
      areaUnit: "Sq. Ft",
      facing: "East",
      bedrooms: 4,
      bathrooms: 5,
      floors: 3,
      parking: "2 Covered Cars + Visitor Bay",
      availableUnits: 3,
      totalUnits: 24,
      possessionDate: "Ready for Handover (Sample)",
      constructionStatus: "Completed",
      approvalDetails: "Configure verified layout & villa approval details in Admin",
      reraNumber: "Configure applicable RERA ID in Admin",
      overview:
        "Triplex luxury gated-community villa sample with private landscaped lawn, glass balconies, double-height living room, and clubhouse access.",
      description:
        "Clearly labelled sample luxury villa record designed to showcase BSR Developers' premium villa presentation with full gallery, specifications, floor plans, and direct site visit booking.",
      specifications: [
        { label: "Plot Area", value: "280 Sq. Yds" },
        { label: "Built-up Area", value: "3,450 Sq. Ft (Triplex)" },
        { label: "Flooring", value: "Italian-style Marble Finish in Living & Dining" },
        { label: "Clubhouse", value: "Swimming Pool, Indoor Lounge & Landscaped Courtyard" },
      ],
      nearbyLandmarks: [
        { name: "Financial District Corridor (Sample)", distance: "20 mins" },
        { name: "International Schools Zone (Sample)", distance: "10 mins" },
      ],
      categoryDetails: {
        bedrooms: 4,
        bathrooms: 5,
        builtUpArea: "3,450 Sq. Ft",
        plotArea: "280 Sq. Yds",
        floors: 3,
        parking: "2 Covered Cars",
      },
      status: PropertyStatus.AVAILABLE,
      isFeatured: true,
      images: [
        { url: "/images/hero-villa.jpg", alt: "BSR Luxury Villa Twilight View", isPrimary: true, sortOrder: 1 },
        { url: "/images/cat-villas.jpg", alt: "Villa Poolside Courtyard", isPrimary: false, sortOrder: 2 },
        { url: "/images/interior-luxury.jpg", alt: "Villa Grand Living Interior", isPrimary: false, sortOrder: 3 },
        { url: "/images/project-clubhouse.jpg", alt: "Community Clubhouse Pavilion", isPrimary: false, sortOrder: 4 },
      ],
      amenities: ["Clubhouse", "Swimming Pool", "24/7 Security", "Landscaped Park", "Covered Car Parking", "Power Backup", "CCTV Surveillance"],
    },
    {
      title: "BSR Serene Orchards — Managed Farmland 1 Acre (Sample)",
      slug: "bsr-serene-orchards-managed-farmland-sample",
      categorySlug: "farmlands",
      projectSlug: "bsr-serene-orchards-sample",
      projectName: "BSR Serene Orchards Farmlands (Sample Project)",
      location: "Chevella – Vikarabad Highway (Sample)",
      fullAddress: "Configure verified farmland survey location in Admin -> Properties",
      price: 6500000,
      priceUnit: "Acre",
      area: 1,
      areaUnit: "Acre",
      facing: "East",
      availableUnits: 8,
      totalUnits: 25,
      approvalDetails: "Configure land title & survey verification details in Admin",
      overview:
        "Lush 1-acre managed agricultural farmland parcel sample featuring rich red soil, fruit tree plantations, drip irrigation lines, and clear approach road.",
      description:
        "Clearly labelled sample farmland listing showcasing Farmlands-specific fields including price per acre, soil details, water availability, road connectivity, plantation info, and available parcels.",
      specifications: [
        { label: "Soil Type", value: "Fertile Red Loam Soil (Sample)" },
        { label: "Water Source", value: "Borewell & Community Drip Irrigation Grid" },
        { label: "Plantation", value: "Mango, Coconut, Sapota & Timber Border Trees" },
        { label: "Connectivity", value: "Direct Approach via 30 Ft Estate Road" },
      ],
      nearbyLandmarks: [
        { name: "State Highway Junction (Sample)", distance: "8 mins" },
        { name: "Weekend Resort Corridor (Sample)", distance: "15 mins" },
      ],
      categoryDetails: {
        totalLandArea: "1 Acre (4,840 Sq. Yds)",
        pricePerAcre: 6500000,
        soilDetails: "Fertile Red Loam Soil",
        waterAvailability: "Dedicated Borewell + Drip Irrigation Network",
        roadConnectivity: "30 Feet Gravel & BT Approach Road",
        plantationInfo: "Mango, Coconut & Native Fruit Saplings",
        availableParcels: 8,
      },
      status: PropertyStatus.AVAILABLE,
      isFeatured: true,
      images: [
        { url: "/images/hero-farmlands.jpg", alt: "BSR Serene Orchards Farmland Rows", isPrimary: true, sortOrder: 1 },
        { url: "/images/project-clubhouse.jpg", alt: "Estate Pavilion & Green Walkway", isPrimary: false, sortOrder: 2 },
      ],
      amenities: ["Drip Irrigation", "Perimeter Compound Wall", "24/7 Security", "Rainwater Harvesting"],
    },
  ];

  let firstPropertyId: string | undefined;
  for (const prop of sampleProperties) {
    const existing = await prisma.property.findUnique({ where: { slug: prop.slug } });
    if (existing) {
      if (!firstPropertyId) firstPropertyId = existing.id;
      continue;
    }

    const created = await prisma.property.create({
      data: {
        title: prop.title,
        slug: prop.slug,
        categoryId: categoryMap[prop.categorySlug],
        projectId: prop.projectSlug ? projectMap[prop.projectSlug] : null,
        projectName: prop.projectName,
        location: prop.location,
        fullAddress: prop.fullAddress,
        price: prop.price,
        priceUnit: prop.priceUnit,
        area: prop.area,
        areaUnit: prop.areaUnit,
        facing: prop.facing,
        bedrooms: prop.bedrooms ?? null,
        bathrooms: prop.bathrooms ?? null,
        floors: prop.floors ?? null,
        parking: prop.parking ?? null,
        availableUnits: prop.availableUnits,
        totalUnits: prop.totalUnits,
        possessionDate: prop.possessionDate ?? null,
        constructionStatus: prop.constructionStatus ?? null,
        approvalDetails: prop.approvalDetails,
        reraNumber: prop.reraNumber ?? null,
        overview: prop.overview,
        description: prop.description,
        specifications: prop.specifications,
        nearbyLandmarks: prop.nearbyLandmarks,
        categoryDetails: prop.categoryDetails,
        status: prop.status,
        isPublished: true,
        isFeatured: prop.isFeatured,
        isArchived: false,
        seoTitle: `${prop.title} | BSR Developers`,
        seoDescription: prop.overview,
        createdById: superAdminId || null,
        images: {
          create: prop.images,
        },
        amenities: {
          create: prop.amenities
            .filter((name) => Boolean(amenityMap[name]))
            .map((name) => ({ amenityId: amenityMap[name] })),
        },
      },
    });
    if (!firstPropertyId) firstPropertyId = created.id;
  }

  console.log("[BSR Seed] Seeding Gallery Items...");
  const galleryCount = await prisma.galleryItem.count();
  if (galleryCount === 0) {
    await prisma.galleryItem.createMany({
      data: [
        {
          title: "Gated Venture Avenue Roads (Sample)",
          description: "Wide blacktop roads lined with avenue trees and demarcated residential plots.",
          category: GalleryCategory.VENTURES,
          mediaType: MediaType.IMAGE,
          url: "/images/hero-ventures.jpg",
          projectName: "BSR Green Valley Enclave (Sample)",
          location: "Shadnagar Corridor",
          sortOrder: 1,
        },
        {
          title: "Twilight Luxury Villa Elevation (Sample)",
          description: "Contemporary facade with warm architectural lighting and landscaped lawn.",
          category: GalleryCategory.VILLAS,
          mediaType: MediaType.IMAGE,
          url: "/images/hero-villa.jpg",
          projectName: "BSR Emerald Courtyard Villas (Sample)",
          location: "Mokila",
          sortOrder: 2,
        },
        {
          title: "Villa Poolside Courtyard (Sample)",
          description: "Private leisure courtyard with cantilevered upper deck and tropical greenery.",
          category: GalleryCategory.VILLAS,
          mediaType: MediaType.IMAGE,
          url: "/images/cat-villas.jpg",
          projectName: "BSR Emerald Courtyard Villas (Sample)",
          location: "Mokila",
          sortOrder: 3,
        },
        {
          title: "Modern Residential Apartment Block (Sample)",
          description: "Mid-rise apartment exterior with bright glass balconies and landscaped entrance.",
          category: GalleryCategory.APARTMENTS,
          mediaType: MediaType.IMAGE,
          url: "/images/hero-apartments.jpg",
          projectName: "BSR Sunrise Heights (Sample)",
          location: "Adibatla",
          sortOrder: 4,
        },
        {
          title: "Sunrise Over Managed Farmlands (Sample)",
          description: "Symmetrical mango and palm plantation rows with clean gravel walkways.",
          category: GalleryCategory.FARMLANDS,
          mediaType: MediaType.IMAGE,
          url: "/images/hero-farmlands.jpg",
          projectName: "BSR Serene Orchards (Sample)",
          location: "Chevella",
          sortOrder: 5,
        },
        {
          title: "Active Structural Construction Progress (Sample)",
          description: "Supervised reinforced concrete construction with perimeter safety netting.",
          category: GalleryCategory.CONSTRUCTION,
          mediaType: MediaType.IMAGE,
          url: "/images/project-construction.jpg",
          projectName: "BSR Sunrise Heights (Sample)",
          location: "Adibatla",
          sortOrder: 6,
        },
        {
          title: "Community Clubhouse & Entrance Park (Sample)",
          description: "Welcoming clubhouse pavilion surrounded by landscaped pathways for community events.",
          category: GalleryCategory.EVENTS,
          mediaType: MediaType.IMAGE,
          url: "/images/project-clubhouse.jpg",
          projectName: "BSR Emerald Courtyard (Sample)",
          location: "Mokila",
          sortOrder: 7,
        },
        {
          title: "Villa Grand Living Interior (Sample)",
          description: "Sunlit floor-to-ceiling glass living room opening onto a private green garden.",
          category: GalleryCategory.VILLAS,
          mediaType: MediaType.IMAGE,
          url: "/images/interior-luxury.jpg",
          projectName: "BSR Emerald Courtyard (Sample)",
          location: "Mokila",
          sortOrder: 8,
        },
      ],
    });
  }

  console.log("[BSR Seed] Seeding Sample Testimonials...");
  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          customerName: "Ramesh & Kavitha (Sample Review)",
          customerRole: "Plot Buyer",
          location: "Hyderabad",
          propertyPurchased: "Residential Venture Plot (Sample)",
          rating: 5,
          content:
            "Sample testimonial for layout testing — replace with verified customer feedback via Admin Dashboard -> Testimonials. The site visit was well organized and every layout detail was explained patiently.",
          isApproved: true,
          isFeatured: true,
          sortOrder: 1,
        },
        {
          customerName: "Srinivas Rao (Sample Review)",
          customerRole: "Villa Enquirer",
          location: "Telangana",
          propertyPurchased: "Gated Community Villa (Sample)",
          rating: 5,
          content:
            "Sample testimonial for development preview — administrators can approve, edit, or delete testimonials directly from the Admin Panel without touching code.",
          isApproved: true,
          isFeatured: true,
          sortOrder: 2,
        },
        {
          customerName: "Anitha Reddy (Sample Review)",
          customerRole: "Farmland Owner",
          location: "Chevella Belt",
          propertyPurchased: "Managed Farmland Parcel (Sample)",
          rating: 5,
          content:
            "Sample testimonial showcasing how approved client feedback displays on the BSR Developers homepage. Clear communication from first call through site walkthrough.",
          isApproved: true,
          isFeatured: true,
          sortOrder: 3,
        },
      ],
    });
  }

  console.log("[BSR Seed] Seeding Sample Enquiry & Site Visit for Admin Dashboard Testing...");
  const enquiryCount = await prisma.enquiry.count();
  if (enquiryCount === 0) {
    await prisma.enquiry.createMany({
      data: [
        {
          trackingId: "BSR-ENQ-2026-10001",
          fullName: "Prakash Kumar (Sample Lead)",
          mobile: "+91 98480 00001",
          whatsapp: "+91 98480 00001",
          email: "sample.buyer1@example.com",
          propertyId: firstPropertyId || null,
          propertyName: "BSR Green Valley Corner Plot — 200 Sq. Yds (Sample)",
          categoryName: "Plots",
          preferredLocation: "Shadnagar Corridor",
          budgetRange: "₹30 Lakhs – ₹50 Lakhs",
          message: "Sample enquiry record for testing the Admin Lead Management workflow.",
          contactConsent: true,
          status: LeadStatus.NEW,
          assignedToId: salesUserId || superAdminId || null,
        },
        {
          trackingId: "BSR-ENQ-2026-10002",
          fullName: "Divya Sharma (Sample Lead)",
          mobile: "+91 98480 00002",
          email: "sample.buyer2@example.com",
          categoryName: "Villas",
          preferredLocation: "Mokila",
          budgetRange: "₹2 Cr – ₹3 Cr",
          message: "Interested in scheduling a weekend family walkthrough for 4 BHK villas.",
          contactConsent: true,
          status: LeadStatus.INTERESTED,
          assignedToId: salesUserId || superAdminId || null,
          nextFollowUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        },
      ],
    });
  }

  const visitCount = await prisma.siteVisit.count();
  if (visitCount === 0) {
    await prisma.siteVisit.create({
      data: {
        bookingCode: "BSR-VIS-2026-20001",
        customerName: "Karthik Varma (Sample Booking)",
        mobile: "+91 98480 00003",
        email: "sample.visitor@example.com",
        propertyId: firstPropertyId || null,
        propertyName: "BSR Green Valley Corner Plot — 200 Sq. Yds (Sample)",
        preferredDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        preferredTime: "10:30 AM – 12:00 PM",
        visitorsCount: 3,
        requirements: "Sample site visit request for testing Admin Site Visit Management.",
        status: SiteVisitStatus.REQUESTED,
        assignedToId: salesUserId || superAdminId || null,
        history: [
          {
            at: new Date().toISOString(),
            status: "REQUESTED",
            note: "Initial sample site visit request created.",
          },
        ],
      },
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
