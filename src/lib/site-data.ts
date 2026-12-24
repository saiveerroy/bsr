import { prisma } from "@/lib/prisma";
import { hasLiveDatabaseConfig } from "@/lib/demo-data";

export type HomepageSectionConfig = {
  id: string;
  label: string;
  visible: boolean;
  order: number;
};

export type CoreActivityItem = {
  title: string;
  description: string;
  icon: string;
  href: string;
};

export type FaqItem = {
  question: string;
  answer: string;
  category?: string;
};

export type SiteSettingsData = {
  companyName: string;
  tagline: string;
  categoriesSubtitle: string;
  ownerName: string;
  founderImageUrl: string;
  businessCategory: string;
  gstNumber: string;
  businessLocation: string;
  closingStatement: string;
  shortDescription: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsappNumber: string;
  email: string;
  officeAddress: string;
  businessHours: string;
  googleMapsEmbedUrl: string;
  googleMapsLink: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    youtube: string;
    linkedin: string;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    ogImage: string;
    googleAnalyticsId: string;
    googleSiteVerification: string;
  };
  homepageSections: HomepageSectionConfig[];
  coreActivities: CoreActivityItem[];
  faqs: FaqItem[];
  whyChooseUs: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
  aboutContent: {
    introHeading: string;
    introText: string;
    storyHeading: string;
    storyText: string;
    vision: string;
    mission: string;
    missionPoints: string[];
    venturesText: string;
    farmlandsText: string;
    constructionsText: string;
    expertise: string[];
    values: Array<{ title: string; description: string }>;
    managementTeam: Array<{ name: string; role: string; bio: string }>;
    achievementsNote: string;
  };
  footerContent: {
    description: string;
    copyrightText: string;
  };
  legalContent: {
    privacyPolicy: string;
    termsAndConditions: string;
  };
};

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  companyName: "BSR Developers",
  tagline: "Keys to Your Dream Home",
  categoriesSubtitle: "Ventures | Farmlands | Constructions",
  ownerName: "Basheer Baig",
  founderImageUrl: "/images/founder-portrait.jpg",
  businessCategory: "Property Developers",
  gstNumber: "37CMMPS8412E1ZP",
  businessLocation: "Rajahmundry, Andhra Pradesh",
  closingStatement: "Your Trust. Our Commitment. Your Dream Home.",
  shortDescription:
    "BSR Developers is a real estate development company based in Rajahmundry, Andhra Pradesh, specializing in transforming agricultural lands into well-planned residential developments and creating modern living spaces.",
  phonePrimary: "9581789666",
  phoneSecondary: "",
  whatsappNumber: "9581789666",
  email: "basheerbaig666@gmail.com",
  officeAddress:
    "Vidyuth Colony, 6th Street, Av Ppa Rao Road, Rajahmundry – 533106, Andhra Pradesh, India.",
  businessHours: "Rajahmundry, Andhra Pradesh",
  googleMapsEmbedUrl: "",
  googleMapsLink:
    "https://www.google.com/maps/search/?api=1&query=Vidyuth+Colony+6th+Street+Av+Ppa+Rao+Road+Rajahmundry+533106+Andhra+Pradesh+India",
  socialLinks: {
    facebook: "",
    instagram: "",
    youtube: "",
    linkedin: "",
  },
  seo: {
    defaultTitle: "BSR Developers | Plots, Villas, Apartments & Farmlands in Rajahmundry",
    defaultDescription:
      "Explore residential plots, villas, apartments, independent houses and farmlands with BSR Developers in Rajahmundry, Andhra Pradesh. Contact us for property enquiries and site visits.",
    ogImage: "/images/hero-villa.jpg",
    googleAnalyticsId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
    googleSiteVerification: process.env.GOOGLE_SITE_VERIFICATION || "",
  },
  homepageSections: [
    { id: "hero", label: "Hero Banner Carousel", visible: true, order: 1 },
    { id: "search", label: "Property Search Panel", visible: true, order: 2 },
    { id: "categories", label: "Explore by Category", visible: true, order: 3 },
    { id: "featured", label: "Featured Properties", visible: true, order: 4 },
    { id: "latest", label: "Latest Properties", visible: true, order: 5 },
    { id: "projects", label: "Our Projects", visible: true, order: 6 },
    { id: "activities", label: "Our Core Business Activities", visible: true, order: 7 },
    { id: "whyChoose", label: "Why Choose BSR Developers", visible: true, order: 8 },
    { id: "gallery", label: "Project Gallery", visible: true, order: 9 },
    { id: "testimonials", label: "Customer Testimonials", visible: true, order: 10 },
    { id: "faq", label: "Frequently Asked Questions (FAQ)", visible: true, order: 11 },
    { id: "siteVisit", label: "Schedule a Site Visit CTA", visible: true, order: 12 },
    { id: "contact", label: "Contact Section", visible: true, order: 13 },
  ],
  coreActivities: [
    {
      title: "Land Development",
      description:
        "Conversion and development of agricultural lands into residential plots, subject to applicable statutory approvals.",
      icon: "Sprout",
      href: "/farmlands",
    },
    {
      title: "Residential Layouts",
      description:
        "Well-planned residential layouts with modern infrastructure and amenities.",
      icon: "MapPinned",
      href: "/plots",
    },
    {
      title: "Gated Communities",
      description:
        "Secure and well-designed gated community projects.",
      icon: "ShieldCheck",
      href: "/projects",
    },
    {
      title: "Group Housing",
      description:
        "Affordable and premium group housing developments.",
      icon: "Users",
      href: "/projects",
    },
    {
      title: "Apartments",
      description:
        "Modern residential apartment projects.",
      icon: "Building2",
      href: "/flats",
    },
    {
      title: "Independent Houses",
      description:
        "Individually designed and constructed homes.",
      icon: "Home",
      href: "/houses",
    },
    {
      title: "Luxury Villas",
      description:
        "Premium villas offering comfort, privacy and quality living.",
      icon: "Castle",
      href: "/villas",
    },
  ],
  faqs: [
    {
      category: "Properties",
      question: "What types of properties does BSR Developers offer?",
      answer:
        "BSR Developers offers land development, residential layouts and open plots, gated communities, group housing, modern apartments, independent houses, luxury villas, and agricultural farmlands in Rajahmundry and Andhra Pradesh.",
    },
    {
      category: "Office & Contact",
      question: "Where is the BSR Developers office located and how can I reach your team?",
      answer:
        "Visit our office at Vidyuth Colony, 6th Street, Av Ppa Rao Road, Rajahmundry – 533106, Andhra Pradesh, India. You can call or message us on WhatsApp at 9581789666, or email basheerbaig666@gmail.com.",
    },
    {
      category: "Site Visits",
      question: "How do I schedule a guided site visit?",
      answer:
        "Use the Book Site Visit page on our website, call 9581789666, or send a WhatsApp message with the property you are interested in. Our team will confirm your preferred date and time slot.",
    },
    {
      category: "Transparency",
      question: "Are layout plans and applicable statutory approval details shared before buying?",
      answer:
        "Yes. Transparent dealings are central to BSR Developers. Relevant layout details, applicable statutory approvals, and available property documents are shared during consultations and guided site visits before any purchase commitment.",
    },
    {
      category: "Pricing",
      question: "How are property prices and special offers displayed?",
      answer:
        "Pricing depends on the property category, area, and configuration. Valid admin-configured discount offers are clearly displayed on listings, and properties marked \"Price on Request\" can be confirmed directly with our office.",
    },
    {
      category: "Account",
      question: "Do I need an account to browse listings or send an enquiry?",
      answer:
        "No. You can freely browse all properties, submit enquiries, and request site visits without registering. Creating an optional customer account lets you save favorite properties and track your enquiries and site visit requests.",
    },
  ],
  whyChooseUs: [
    {
      title: "Customer-Focused Approach",
      description:
        "Every property recommendation and service step is aligned around your family needs, goals, and comfort.",
      icon: "Users",
    },
    {
      title: "Strategic Project Locations",
      description:
        "Developments thoughtfully positioned across accessible growth areas of Rajahmundry and Andhra Pradesh.",
      icon: "MapPin",
    },
    {
      title: "Quality Development & Construction",
      description:
        "Focused on practical layout planning, dependable infrastructure, and lasting residential construction.",
      icon: "HardHat",
    },
    {
      title: "Transparent Dealings",
      description:
        "Clear pricing breakdowns, open communication, and straightforward guidance in every transaction.",
      icon: "ShieldCheck",
    },
    {
      title: "Residential Solutions for Every Budget",
      description:
        "Comprehensive options spanning affordable residential plots, group housing, modern flats, houses, and luxury villas.",
      icon: "Handshake",
    },
    {
      title: "Commitment to Customer Satisfaction",
      description:
        "Dedicated assistance from your first enquiry and site visit through documentation coordination.",
      icon: "FileCheck2",
    },
  ],
  aboutContent: {
    introHeading: "Building Dreams, Creating Communities, Developing Futures.",
    introText:
      "BSR Developers is a real estate development company based in Rajahmundry, Andhra Pradesh, specializing in transforming agricultural lands into well-planned residential developments and creating modern living spaces. We offer comprehensive real estate solutions, catering to the diverse needs of customers, from affordable residential plots to premium villas and modern housing projects.",
    storyHeading: "About BSR Developers",
    storyText:
      "Led by Basheer Baig in Rajahmundry, Andhra Pradesh, BSR Developers serves families and property buyers seeking dependable land development, residential layouts, gated communities, group housing, apartments, independent houses, and luxury villas.\n\nOur focus remains straightforward: clear communication, thoughtful development, and residential solutions suited to every budget.",
    vision:
      "To become one of the most trusted and respected real estate development companies in Andhra Pradesh by delivering quality projects and creating long-term value for our customers.",
    mission:
      "To provide affordable and premium residential properties, develop well-planned communities, and maintain transparency and trust in every transaction.",
    missionPoints: [
      "To provide affordable and premium residential properties.",
      "To develop well-planned residential communities.",
      "To maintain transparency and trust in every transaction.",
      "To deliver quality construction and infrastructure.",
      "To create valuable real estate opportunities for future generations.",
    ],
    venturesText:
      "Well-planned residential layouts and gated community ventures with modern infrastructure, amenities, and clear layout details, subject to applicable statutory approvals.",
    farmlandsText:
      "Conversion and development of agricultural lands into residential plots, subject to applicable statutory approvals, alongside serene land solutions in Andhra Pradesh.",
    constructionsText:
      "Group housing, modern residential apartments, individually designed independent houses, and luxury villas built for comfort, privacy, and quality living.",
    expertise: [
      "Land Development & Statutory-Compliant Plot Conversion",
      "Residential Layouts & Modern Infrastructure",
      "Secure Gated Communities & Group Housing",
      "Modern Residential Apartments",
      "Independent Houses & Luxury Villas",
    ],
    values: [
      {
        title: "Transparency",
        description: "Open, honest communication regarding pricing, specifications, and every transaction.",
      },
      {
        title: "Customer Trust",
        description: "Your Trust. Our Commitment. Your Dream Home — guiding families without pressure.",
      },
      {
        title: "Quality Development",
        description: "Careful planning across infrastructure, layouts, and modern residential construction.",
      },
      {
        title: "Long-Term Value",
        description: "Creating well-connected communities and valuable real estate opportunities for future generations.",
      },
    ],
    managementTeam: [
      {
        name: "Basheer Baig",
        role: "Owner — BSR Developers",
        bio: "Leading BSR Developers in Rajahmundry, Andhra Pradesh across land development, residential layouts, gated communities, housing, and villa projects.",
      },
    ],
    achievementsNote:
      "BSR Developers is committed to verified, transparent communication. Company milestones, handover records, and official project approvals are published only after verification by the management team.",
  },
  footerContent: {
    description:
      "BSR Developers — Building Dreams, Creating Communities, Developing Futures. Your Trust. Our Commitment. Your Dream Home. Rajahmundry, Andhra Pradesh.",
    copyrightText: `© ${new Date().getFullYear()} BSR Developers. All rights reserved.`,
  },
  legalContent: {
    privacyPolicy: `## Privacy Policy — BSR Developers\n\nBSR Developers (Owner: Basheer Baig), Rajahmundry, Andhra Pradesh, respects your privacy and is committed to protecting the personal details you share when enquiring about properties, scheduling site visits, or creating a customer account.\n\n### 1. Information We Collect\n- Contact information such as your name, mobile number, WhatsApp number, and email address submitted through enquiry, contact, or site visit booking forms.\n- Property preferences, saved properties, and enquiry history when you sign in to a customer account.\n\n### 2. How We Use Information\n- To respond to your property enquiries and coordinate requested site visits.\n- To share requested property brochures, floor plans, or availability updates.\n- To improve website functionality and customer support quality.\n\n### 3. Data Security & Access\n- Customer records are accessible only to the account holder and authorized BSR Developers team members governed by role-based access control.\n- We do not sell your personal contact information to third-party marketers.\n\n### 4. Contact\nFor questions regarding your contact records, call 9581789666, email basheerbaig666@gmail.com, or visit Vidyuth Colony, 6th Street, Av Ppa Rao Road, Rajahmundry – 533106, Andhra Pradesh, India.`,
    termsAndConditions: `## Terms and Conditions — BSR Developers\n\nBy accessing and using the BSR Developers website and property platform, you agree to the following terms.\n\n### 1. Property Information & Specifications\n- Property details, layouts, photographs, availability, and pricing (including any admin-configured discount offers) displayed on this platform are maintained for informational purposes and may be updated by BSR Developers as project status changes.\n- Buyers are encouraged to review official layout documents, applicable statutory approvals, and sale agreements directly with our team before making any purchase commitment.\n\n### 2. Enquiries & Site Visits\n- Submitting an enquiry or site visit request does not constitute a binding booking or allotment of any property.\n- Site visit schedules are subject to confirmation by our team.\n\n### 3. Account Responsibility\n- Customers who register an account are responsible for keeping their login credentials secure.\n\n### 4. Intellectual Property\n- The BSR Developers brand name, original logo, and platform content remain the property of BSR Developers and may not be reproduced without authorization.\n\nBSR Developers • GST: 37CMMPS8412E1ZP • Rajahmundry – 533106, Andhra Pradesh, India.`,
  },
};

export async function getSiteSettings(): Promise<SiteSettingsData> {
  if (!hasLiveDatabaseConfig()) {
    return DEFAULT_SITE_SETTINGS;
  }
  try {
    const rows = await prisma.websiteSetting.findMany();
    if (!rows.length) return DEFAULT_SITE_SETTINGS;

    const map = new Map<string, unknown>();
    for (const row of rows) {
      map.set(row.key, row.value);
    }

    const rawGeneral = (map.get("general") as Partial<SiteSettingsData>) || {};
    const isOldPlaceholder =
      rawGeneral.email === "info@bsrdevelopers.example" ||
      (typeof rawGeneral.officeAddress === "string" &&
        rawGeneral.officeAddress.includes("Configure official BSR Developers"));

    const general = isOldPlaceholder ? {} : rawGeneral;
    const socialLinks = (map.get("socialLinks") as Partial<SiteSettingsData["socialLinks"]>) || {};
    const rawSeo = (map.get("seo") as Partial<SiteSettingsData["seo"]>) || {};
    const seo = isOldPlaceholder ? {} : rawSeo;
    const homepageSections = map.get("homepageSections") as HomepageSectionConfig[] | undefined;
    const coreActivities = map.get("coreActivities") as CoreActivityItem[] | undefined;
    const faqs = map.get("faqs") as FaqItem[] | undefined;
    const whyChooseUs = isOldPlaceholder
      ? undefined
      : (map.get("whyChooseUs") as SiteSettingsData["whyChooseUs"] | undefined);
    const rawAbout = isOldPlaceholder
      ? {}
      : (map.get("aboutContent") as Partial<SiteSettingsData["aboutContent"]>) || {};
    const footerContent = isOldPlaceholder
      ? {}
      : (map.get("footerContent") as Partial<SiteSettingsData["footerContent"]>) || {};
    const legalContent = isOldPlaceholder
      ? {}
      : (map.get("legalContent") as Partial<SiteSettingsData["legalContent"]>) || {};

    // Migrate stored homepageSections: remove "services" and place "activities" in its slot
    let mergedSections: HomepageSectionConfig[] =
      Array.isArray(homepageSections) && homepageSections.length > 0
        ? [...homepageSections].sort((a, b) => a.order - b.order)
        : DEFAULT_SITE_SETTINGS.homepageSections;
    const hasServicesSection = mergedSections.some((s) => s.id === "services");
    const existingActivities = mergedSections.find((s) => s.id === "activities");
    if (hasServicesSection || !existingActivities) {
      const activitiesItem: HomepageSectionConfig = existingActivities ?? {
        id: "activities",
        label: "Our Core Business Activities",
        visible: true,
        order: 7,
      };
      const withoutActivities = mergedSections.filter((s) => s.id !== "activities");
      const servicesIdx = withoutActivities.findIndex((s) => s.id === "services");
      if (servicesIdx !== -1) {
        withoutActivities.splice(servicesIdx, 1, activitiesItem);
      } else {
        const projectsIdx = withoutActivities.findIndex((s) => s.id === "projects");
        if (projectsIdx !== -1) {
          withoutActivities.splice(projectsIdx + 1, 0, activitiesItem);
        } else {
          withoutActivities.push(activitiesItem);
        }
      }
      mergedSections = withoutActivities.map((s, i) => ({ ...s, order: i + 1 }));
    }
    if (!mergedSections.some((s) => s.id === "faq")) {
      const faqItem: HomepageSectionConfig = {
        id: "faq",
        label: "Frequently Asked Questions (FAQ)",
        visible: true,
        order: 11,
      };
      const copy = [...mergedSections];
      const siteVisitIdx = copy.findIndex((s) => s.id === "siteVisit");
      const contactIdx = copy.findIndex((s) => s.id === "contact");
      const insertAt =
        siteVisitIdx !== -1 ? siteVisitIdx : contactIdx !== -1 ? contactIdx : copy.length;
      copy.splice(insertAt, 0, faqItem);
      mergedSections = copy.map((s, i) => ({ ...s, order: i + 1 }));
    }

    return {
      ...DEFAULT_SITE_SETTINGS,
      ...general,
      socialLinks: { ...DEFAULT_SITE_SETTINGS.socialLinks, ...socialLinks },
      seo: { ...DEFAULT_SITE_SETTINGS.seo, ...seo },
      homepageSections: mergedSections,
      coreActivities:
        Array.isArray(coreActivities) && coreActivities.length > 0
          ? coreActivities
          : DEFAULT_SITE_SETTINGS.coreActivities,
      faqs:
        Array.isArray(faqs) && faqs.length > 0
          ? faqs
          : DEFAULT_SITE_SETTINGS.faqs,
      whyChooseUs:
        Array.isArray(whyChooseUs) && whyChooseUs.length > 0
          ? whyChooseUs
          : DEFAULT_SITE_SETTINGS.whyChooseUs,
      aboutContent: {
        ...DEFAULT_SITE_SETTINGS.aboutContent,
        ...rawAbout,
        missionPoints:
          Array.isArray(rawAbout.missionPoints) && rawAbout.missionPoints.length > 0
            ? rawAbout.missionPoints
            : DEFAULT_SITE_SETTINGS.aboutContent.missionPoints,
      },
      footerContent: { ...DEFAULT_SITE_SETTINGS.footerContent, ...footerContent },
      legalContent: { ...DEFAULT_SITE_SETTINGS.legalContent, ...legalContent },
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
