import { z } from "zod";

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  mobile: z
    .string()
    .trim()
    .min(8, "Valid mobile number is required")
    .max(20),
  whatsapp: z.string().trim().max(20).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  propertyId: z.string().optional().nullable(),
  propertyName: z.string().trim().max(200).optional().or(z.literal("")),
  categoryName: z.string().trim().max(80).optional().or(z.literal("")),
  preferredLocation: z.string().trim().max(150).optional().or(z.literal("")),
  budgetRange: z.string().trim().max(100).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  contactConsent: z.boolean().refine((v) => v === true, {
    message: "Please confirm contact consent so our team can reach you.",
  }),
  source: z.string().trim().max(60).optional(),
  website: z.string().max(0, "Spam detected").optional(), // honeypot
});

export const siteVisitSchema = z.object({
  customerName: z.string().trim().min(2, "Your name is required").max(120),
  mobile: z.string().trim().min(8, "Valid mobile number is required").max(20),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  propertyId: z.string().optional().nullable(),
  propertyName: z.string().trim().max(200).optional().or(z.literal("")),
  preferredDate: z.string().min(1, "Preferred date is required"),
  preferredTime: z.string().trim().min(1, "Preferred time slot is required").max(50),
  visitorsCount: z.coerce.number().int().min(1).max(20).default(1),
  requirements: z.string().trim().max(1000).optional().or(z.literal("")),
  website: z.string().max(0, "Spam detected").optional(), // honeypot
});

export const propertySchema = z.object({
  title: z.string().trim().min(3, "Property name is required").max(200),
  slug: z.string().trim().max(220).optional().or(z.literal("")),
  categoryId: z.string().min(1, "Property category is required"),
  projectId: z.string().optional().nullable().or(z.literal("")),
  projectName: z.string().trim().max(180).optional().nullable().or(z.literal("")),
  location: z.string().trim().min(2, "Location is required").max(160),
  fullAddress: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  mapUrl: z.string().trim().max(1000).optional().nullable().or(z.literal("")),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  price: z.coerce.number().min(0, "Price must be a valid amount"),
  originalPrice: z.coerce.number().min(0).optional().nullable(),
  discountedPrice: z.coerce.number().min(0).optional().nullable(),
  pricingMode: z
    .enum(["STARTING", "FIXED", "DISCOUNT", "NEGOTIABLE", "PRICE_ON_REQUEST"])
    .default("STARTING"),
  isNegotiable: z.boolean().default(false),
  priceOnRequest: z.boolean().default(false),
  specialOfferLabel: z.string().trim().max(80).optional().nullable().or(z.literal("")),
  priceUnit: z.string().trim().max(40).default("Total"),
  area: z.coerce.number().min(0, "Area must be a valid number"),
  areaUnit: z.string().trim().max(40).default("Sq. Yds"),
  facing: z.string().trim().max(60).optional().nullable().or(z.literal("")),
  bedrooms: z.coerce.number().int().min(0).max(30).optional().nullable(),
  bathrooms: z.coerce.number().int().min(0).max(30).optional().nullable(),
  floors: z.coerce.number().int().min(0).max(100).optional().nullable(),
  parking: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  availableUnits: z.coerce.number().int().min(0).optional().nullable(),
  totalUnits: z.coerce.number().int().min(0).optional().nullable(),
  possessionDate: z.string().trim().max(100).optional().nullable().or(z.literal("")),
  constructionStatus: z.string().trim().max(100).optional().nullable().or(z.literal("")),
  approvalDetails: z.string().trim().max(250).optional().nullable().or(z.literal("")),
  reraNumber: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  overview: z.string().trim().max(1500).optional().nullable().or(z.literal("")),
  description: z.string().trim().min(10, "Property description is required"),
  specifications: z.array(z.object({ label: z.string(), value: z.string() })).optional().nullable(),
  nearbyLandmarks: z.array(z.object({ name: z.string(), distance: z.string() })).optional().nullable(),
  categoryDetails: z.record(z.any()).optional().nullable(),
  customVariations: z
    .array(
      z.object({
        name: z.string(),
        value: z.string(),
        price: z.string().optional(),
        area: z.string().optional(),
        status: z.string().optional(),
      })
    )
    .optional()
    .nullable(),
  videoUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  brochureUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  floorPlanUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  layoutPlanUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  status: z
    .enum(["AVAILABLE", "SOLD", "RESERVED", "UNDER_CONSTRUCTION", "UPCOMING"])
    .default("AVAILABLE"),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isArchived: z.boolean().default(false),
  seoTitle: z.string().trim().max(160).optional().nullable().or(z.literal("")),
  seoDescription: z.string().trim().max(320).optional().nullable().or(z.literal("")),
  amenityIds: z.array(z.string()).optional().default([]),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        alt: z.string().optional().nullable(),
        caption: z.string().optional().nullable(),
        isPrimary: z.boolean().optional(),
        sortOrder: z.number().optional(),
      })
    )
    .optional()
    .default([]),
});

export const projectSchema = z.object({
  name: z.string().trim().min(2, "Project name is required").max(200),
  slug: z.string().trim().max(220).optional().or(z.literal("")),
  category: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(160),
  fullAddress: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  description: z.string().trim().min(10),
  startDate: z.string().optional().nullable().or(z.literal("")),
  expectedCompletionDate: z.string().optional().nullable().or(z.literal("")),
  status: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "ON_HOLD"]).default("ONGOING"),
  progressPercentage: z.coerce.number().int().min(0).max(100).default(0),
  bannerImage: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  galleryImages: z.array(z.string()).optional().default([]),
  amenities: z.array(z.string()).optional().default([]),
  brochureUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  mapUrl: z.string().trim().max(1000).optional().nullable().or(z.literal("")),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  isArchived: z.boolean().default(false),
  seoTitle: z.string().trim().max(160).optional().nullable().or(z.literal("")),
  seoDescription: z.string().trim().max(320).optional().nullable().or(z.literal("")),
});

export const customerRegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().min(8, "Enter a valid phone number").max(20),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const bannerSchema = z.object({
  title: z.string().trim().min(2).max(160),
  highlightText: z.string().trim().max(160).optional().nullable().or(z.literal("")),
  subtitle: z.string().trim().max(400).optional().nullable().or(z.literal("")),
  badgeItems: z.array(z.string()).optional().default([]),
  ctaText: z.string().trim().max(80).optional().nullable().or(z.literal("")),
  ctaLink: z.string().trim().max(240).optional().nullable().or(z.literal("")),
  secondaryCtaText: z.string().trim().max(80).optional().nullable().or(z.literal("")),
  secondaryCtaLink: z.string().trim().max(240).optional().nullable().or(z.literal("")),
  imageUrl: z.string().trim().min(1, "Banner image is required"),
  placement: z.enum(["HERO", "PROMO"]).default("HERO"),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(180).optional().or(z.literal("")),
  shortDescription: z.string().trim().min(5).max(400),
  fullDescription: z.string().trim().min(10),
  features: z.array(z.string()).optional().default([]),
  imageUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  icon: z.string().trim().max(60).default("Building2"),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(true),
  seoTitle: z.string().trim().max(160).optional().nullable().or(z.literal("")),
  seoDescription: z.string().trim().max(320).optional().nullable().or(z.literal("")),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  category: z.enum([
    "VENTURES",
    "APARTMENTS",
    "VILLAS",
    "FARMLANDS",
    "CONSTRUCTION",
    "EVENTS",
    "VIDEOS",
  ]),
  mediaType: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
  url: z.string().trim().min(1, "Media URL is required"),
  thumbnailUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  projectName: z.string().trim().max(160).optional().nullable().or(z.literal("")),
  location: z.string().trim().max(160).optional().nullable().or(z.literal("")),
  sortOrder: z.coerce.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerRole: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  location: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  propertyPurchased: z.string().trim().max(160).optional().nullable().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  content: z.string().trim().min(10).max(1200),
  avatarUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  isApproved: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});
