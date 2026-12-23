import type { Metadata } from "next";
import { CategoryPageView } from "@/components/CategoryPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Luxury Gated Community Villas",
  description:
    "Discover premium villas with spacious built-up and plot areas, multi-floor layouts, private parking, and curated community amenities.",
};

export default function VillasPage() {
  return (
    <CategoryPageView
      config={{
        slug: "villas",
        heading: "Luxury Villas",
        subheading:
          "Experience gated-community residences designed with generous plot areas, refined architectural elevations, multi-level living spaces, and clubhouse amenities.",
        highlights: [
          "Spacious Plot & Built-up Area",
          "Duplex & Triplex Layouts",
          "Clubhouse & Landscaped Parks",
          "Gated Security",
        ],
      }}
    />
  );
}
