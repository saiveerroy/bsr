import type { Metadata } from "next";
import { CategoryPageView } from "@/components/CategoryPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Managed Agricultural Farmlands",
  description:
    "Explore agricultural farmland parcels with total land area, price per acre, soil details, water availability, road connectivity, and plantation information.",
};

export default function FarmlandsPage() {
  return (
    <CategoryPageView
      config={{
        slug: "farmlands",
        heading: "Managed Farmlands",
        subheading:
          "Browse serene agricultural land parcels featuring transparent per-acre pricing, fertile soil notes, water availability, plantation details, and road connectivity.",
        highlights: [
          "Total Land Area & Price / Acre",
          "Soil & Water Availability",
          "Plantation Details",
          "Clear Road Connectivity",
        ],
      }}
    />
  );
}
