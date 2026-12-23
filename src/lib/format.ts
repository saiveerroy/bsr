import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, unit?: string | null): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return "Price on Request";
  }

  let formatted: string;
  if (amount >= 10000000) {
    const crores = amount / 10000000;
    formatted = `₹${crores % 1 === 0 ? crores.toFixed(0) : crores.toFixed(2)} Cr`;
  } else if (amount >= 100000) {
    const lakhs = amount / 100000;
    formatted = `₹${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(2)} Lakhs`;
  } else {
    formatted = `₹${amount.toLocaleString("en-IN")}`;
  }

  if (unit && unit !== "Total" && unit.trim() !== "") {
    return `${formatted} / ${unit}`;
  }
  return formatted;
}

export function formatExactINR(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "Price on Request";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function buildWhatsAppUrl(
  phone: string | null | undefined,
  message: string
): string {
  const digits = (phone || "").replace(/[^\d]/g, "");
  if (!digits) return "/contact";
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string | null | undefined): string {
  const cleaned = (phone || "").replace(/[^\d+]/g, "");
  if (!cleaned) return "/contact";
  if (/^\d{10}$/.test(cleaned)) {
    return `tel:+91${cleaned}`;
  }
  return `tel:${cleaned}`;
}

export type ResolvedPropertyPricing = {
  isRequestOnly: boolean;
  displayPrice: string;
  exactDisplay: string;
  originalDisplay: string | null;
  discountPercent: number | null;
  label: string;
  offerBadge: string | null;
  isNegotiable: boolean;
};

export function resolvePropertyPricing(p: {
  price: number;
  priceUnit?: string | null;
  originalPrice?: number | null;
  discountedPrice?: number | null;
  pricingMode?: string | null;
  isNegotiable?: boolean;
  priceOnRequest?: boolean;
  specialOfferLabel?: string | null;
}): ResolvedPropertyPricing {
  const isNeg = Boolean(p.isNegotiable || p.pricingMode === "NEGOTIABLE");
  const offerBadge = p.specialOfferLabel?.trim() || null;

  if (
    p.priceOnRequest ||
    p.pricingMode === "PRICE_ON_REQUEST" ||
    (!p.discountedPrice && (!Number.isFinite(p.price) || p.price <= 0))
  ) {
    return {
      isRequestOnly: true,
      displayPrice: "Price on Request",
      exactDisplay: "Contact for pricing",
      originalDisplay: null,
      discountPercent: null,
      label: "Price on Request",
      offerBadge,
      isNegotiable: isNeg,
    };
  }

  const orig = Number(p.originalPrice || 0);
  const disc = Number(p.discountedPrice || 0);
  const hasValidDiscount = orig > 0 && disc > 0 && orig > disc;
  const effectivePrice = hasValidDiscount ? disc : p.price;

  return {
    isRequestOnly: false,
    displayPrice: formatPrice(effectivePrice, p.priceUnit),
    exactDisplay: formatExactINR(effectivePrice),
    originalDisplay: hasValidDiscount ? formatPrice(orig, p.priceUnit) : null,
    discountPercent: hasValidDiscount ? Math.round(((orig - disc) / orig) * 100) : null,
    label:
      p.pricingMode === "STARTING"
        ? "Starting Price"
        : isNeg
          ? "Price (Negotiable)"
          : hasValidDiscount
            ? "Offer Price"
            : "Price",
    offerBadge,
    isNegotiable: isNeg,
  };
}

export function generateTrackingCode(prefix: "BSR-ENQ" | "BSR-VIS"): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${year}-${rand}`;
}

export function extractYouTubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const regExp =
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/;
  const match = trimmed.match(regExp);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  return null;
}

export function getSafeMapEmbedUrl(mapUrl: string | null | undefined, location?: string): string | null {
  if (mapUrl && mapUrl.includes("google.com/maps/embed")) {
    return mapUrl;
  }
  const query = location?.trim();
  if (!query) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
}

export function statusBadgeStyle(status: string): string {
  const map: Record<string, string> = {
    AVAILABLE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    SOLD: "bg-red-50 text-red-700 border-red-200",
    RESERVED: "bg-amber-50 text-amber-700 border-amber-200",
    UNDER_CONSTRUCTION: "bg-sky-50 text-sky-700 border-sky-200",
    UPCOMING: "bg-indigo-50 text-indigo-700 border-indigo-200",
    ONGOING: "bg-amber-50 text-amber-700 border-amber-200",
    COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    ON_HOLD: "bg-slate-100 text-slate-700 border-slate-200",
    NEW: "bg-blue-50 text-blue-700 border-blue-200",
    CONTACTED: "bg-cyan-50 text-cyan-700 border-cyan-200",
    INTERESTED: "bg-purple-50 text-purple-700 border-purple-200",
    FOLLOW_UP_REQUIRED: "bg-amber-50 text-amber-700 border-amber-200",
    SITE_VISIT_SCHEDULED: "bg-indigo-50 text-indigo-700 border-indigo-200",
    CONVERTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    NOT_INTERESTED: "bg-slate-100 text-slate-600 border-slate-200",
    REQUESTED: "bg-amber-50 text-amber-700 border-amber-200",
    CONFIRMED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    RESCHEDULED: "bg-sky-50 text-sky-700 border-sky-200",
    CANCELLED: "bg-red-50 text-red-700 border-red-200",
  };
  return map[status] || "bg-slate-100 text-slate-700 border-slate-200";
}

export function humanizeEnum(value: string): string {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
