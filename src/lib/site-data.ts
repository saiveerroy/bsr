import { prisma } from "@/lib/prisma";

export type HomepageSectionConfig = {
  id: string;
  label: string;
  visible: boolean;
  order: number;
};

export type SiteSettingsData = {
  companyName: string;
  tagline: string;
  categoriesSubtitle: string;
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
  shortDescription:
    "BSR Developers brings together residential ventures, managed farmlands, and quality construction solutions with transparent guidance from discovery to ownership.",
  phonePrimary: "+91 00000 00000",
  phoneSecondary: "",
  whatsappNumber: "+91 00000 00000",
  email: "info@bsrdevelopers.example",
  officeAddress:
    "Configure official BSR Developers office address in Admin Dashboard -> Settings.",
  businessHours: "Monday – Sunday: 9:30 AM – 7:00 PM (Configure in Admin Settings)",
  googleMapsEmbedUrl: "",
  googleMapsLink: "https://maps.google.com",
  socialLinks: {
    facebook: "",
    instagram: "",
    youtube: "",
    linkedin: "",
  },
  seo: {
    defaultTitle: "BSR Developers | Keys to Your Dream Home — Ventures, Farmlands & Constructions",
    defaultDescription:
      "Explore verified residential plots, modern flats, independent houses, luxury villas, and managed farmlands with BSR Developers.",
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
    { id: "services", label: "Our Services", visible: true, order: 7 },
    { id: "whyChoose", label: "Why Choose BSR Developers", visible: true, order: 8 },
    { id: "gallery", label: "Project Gallery", visible: true, order: 9 },
    { id: "testimonials", label: "Customer Testimonials", visible: true, order: 10 },
    { id: "siteVisit", label: "Schedule a Site Visit CTA", visible: true, order: 11 },
    { id: "contact", label: "Contact Section", visible: true, order: 12 },
  ],
  whyChooseUs: [
    {
      title: "Customer-Focused Service",
      description:
        "Every recommendation is shaped around your family requirements, preferred location, and comfortable budget.",
      icon: "Users",
    },
    {
      title: "End-to-End Property Assistance",
      description:
        "Dedicated support from shortlisting properties and arranging site visits through documentation coordination.",
      icon: "Handshake",
    },
    {
      title: "Thoughtful Location Selection",
      description:
        "We focus on residential corridors, growth zones, and serene farmland stretches with strong connectivity.",
      icon: "MapPin",
    },
    {
      title: "Clear Project Information",
      description:
        "Structured property specifications, layout details, and approval information presented clearly for informed decisions.",
      icon: "FileCheck2",
    },
    {
      title: "Professional Support Team",
      description:
        "Responsive property advisors and site coordinators ready to answer questions before and after every visit.",
      icon: "Headphones",
    },
    {
      title: "Transparent Communication",
      description:
        "Straightforward pricing breakdowns, clear milestone updates, and honest guidance at every step.",
      icon: "ShieldCheck",
    },
  ],
  aboutContent: {
    introHeading: "Building Spaces Designed Around Trust & Lasting Value",
    introText:
      "BSR Developers operates across three core pillars — Ventures, Farmlands, and Constructions. Guided by our brand promise, 'Keys to Your Dream Home', we help families and buyers discover thoughtfully planned plots, modern residences, and serene agricultural estates. (Customize this corporate introduction from Admin -> Website Content.)",
    storyHeading: "Our Story",
    storyText:
      "Edit this section in the Admin Panel under Website Content -> About Us to share the verified founding story and journey of BSR Developers.",
    vision:
      "To be a trusted real estate development partner known for clear communication, well-planned communities, and customer-first service across residential ventures, farmlands, and constructions.",
    mission:
      "To guide every buyer with accurate property information, organized site visits, and dependable support while delivering residential spaces and land developments built with care.",
    venturesText:
      "Well-planned plotted residential layouts featuring wide internal roads, thoughtful orientation, and clear layout details for families looking to build their own home.",
    farmlandsText:
      "Managed agricultural land parcels designed for peaceful weekend retreats, plantations, and long-term land stewardship with accessible road connectivity.",
    constructionsText:
      "Quality residential apartments, independent houses, contemporary villas, and commercial structures executed with attention to functional design and materials.",
    expertise: [
      "Plotted Residential Ventures & Layout Planning",
      "Managed Agricultural Farmland Development",
      "Residential Flats, Houses & Villa Construction",
      "Commercial Construction Solutions",
      "Guided Site Visits & Buyer Consultation",
    ],
    values: [
      {
        title: "Transparency",
        description: "Open, honest communication regarding specifications, pricing, and project documentation.",
      },
      {
        title: "Customer Commitment",
        description: "Listening carefully to each buyer's goals and offering tailored assistance without pressure.",
      },
      {
        title: "Quality Execution",
        description: "Focusing on practical planning, enduring workmanship, and clean site infrastructure.",
      },
      {
        title: "Reliability",
        description: "Standing by our commitments with responsive support before, during, and after handover.",
      },
    ],
    managementTeam: [
      {
        name: "Leadership Profile (Configure in Admin)",
        role: "Managing Director / Founder",
        bio: "Add verified leadership names, designations, and biographies from Admin Dashboard -> Website Content.",
      },
      {
        name: "Operations & Projects Lead (Configure in Admin)",
        role: "Head of Ventures & Constructions",
        bio: "Add verified project leadership details from Admin Dashboard -> Website Content.",
      },
    ],
    achievementsNote:
      "Add verified company milestones, completed handover counts, or official recognitions in Admin Dashboard -> Website Content. BSR Developers does not display unverified statistics.",
  },
  footerContent: {
    description:
      "BSR Developers — Ventures | Farmlands | Constructions. Helping you find the Keys to Your Dream Home with dedicated property assistance.",
    copyrightText: `© ${new Date().getFullYear()} BSR Developers. All rights reserved.`,
  },
  legalContent: {
    privacyPolicy: `## Privacy Policy — BSR Developers\n\nBSR Developers respects your privacy and is committed to protecting the personal details you share when enquiring about properties, scheduling site visits, or creating a customer account.\n\n### 1. Information We Collect\n- Contact information such as your name, mobile number, WhatsApp number, and email address submitted through enquiry, contact, or site visit booking forms.\n- Property preferences, saved properties, and enquiry history when you sign in to a customer account.\n\n### 2. How We Use Information\n- To respond to your property enquiries and coordinate requested site visits.\n- To share requested property brochures, floor plans, or availability updates.\n- To improve website functionality and customer support quality.\n\n### 3. Data Security & Access\n- Customer records are accessible only to the account holder and authorized BSR Developers team members governed by role-based access control.\n- We do not sell your personal contact information to third-party marketers.\n\n### 4. Contact\nTo update or request deletion of your contact records, please reach out through our official Contact Us page. (Administrators may customize this full legal notice in Admin -> Website Content.)`,
    termsAndConditions: `## Terms and Conditions — BSR Developers\n\nBy accessing and using the BSR Developers website and property platform, you agree to the following terms.\n\n### 1. Property Information & Specifications\n- Property details, layouts, photographs, availability, and pricing displayed on this platform are maintained for informational purposes and may be updated by BSR Developers as project status changes.\n- Buyers are encouraged to review official layout documents, approval copies, and sale agreements directly with our team before making any purchase commitment.\n\n### 2. Enquiries & Site Visits\n- Submitting an enquiry or site visit request does not constitute a binding booking or allotment of any property.\n- Site visit schedules are subject to confirmation by our sales coordination team.\n\n### 3. Account Responsibility\n- Customers who register an account are responsible for keeping their login credentials secure.\n\n### 4. Intellectual Property\n- The BSR Developers brand name, original logo, and platform content remain the property of BSR Developers and may not be reproduced without authorization.\n\n(Administrators may edit these Terms and Conditions in Admin -> Website Content.)`,
  },
};

export async function getSiteSettings(): Promise<SiteSettingsData> {
  try {
    const rows = await prisma.websiteSetting.findMany();
    if (!rows.length) return DEFAULT_SITE_SETTINGS;

    const map = new Map<string, unknown>();
    for (const row of rows) {
      map.set(row.key, row.value);
    }

    const general = (map.get("general") as Partial<SiteSettingsData>) || {};
    const socialLinks = (map.get("socialLinks") as Partial<SiteSettingsData["socialLinks"]>) || {};
    const seo = (map.get("seo") as Partial<SiteSettingsData["seo"]>) || {};
    const homepageSections = map.get("homepageSections") as HomepageSectionConfig[] | undefined;
    const whyChooseUs = map.get("whyChooseUs") as SiteSettingsData["whyChooseUs"] | undefined;
    const aboutContent = (map.get("aboutContent") as Partial<SiteSettingsData["aboutContent"]>) || {};
    const footerContent = (map.get("footerContent") as Partial<SiteSettingsData["footerContent"]>) || {};
    const legalContent = (map.get("legalContent") as Partial<SiteSettingsData["legalContent"]>) || {};

    return {
      ...DEFAULT_SITE_SETTINGS,
      ...general,
      socialLinks: { ...DEFAULT_SITE_SETTINGS.socialLinks, ...socialLinks },
      seo: { ...DEFAULT_SITE_SETTINGS.seo, ...seo },
      homepageSections:
        Array.isArray(homepageSections) && homepageSections.length > 0
          ? homepageSections
          : DEFAULT_SITE_SETTINGS.homepageSections,
      whyChooseUs:
        Array.isArray(whyChooseUs) && whyChooseUs.length > 0
          ? whyChooseUs
          : DEFAULT_SITE_SETTINGS.whyChooseUs,
      aboutContent: { ...DEFAULT_SITE_SETTINGS.aboutContent, ...aboutContent },
      footerContent: { ...DEFAULT_SITE_SETTINGS.footerContent, ...footerContent },
      legalContent: { ...DEFAULT_SITE_SETTINGS.legalContent, ...legalContent },
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
