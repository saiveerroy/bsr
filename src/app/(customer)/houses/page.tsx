import type { Metadata } from "next";
import { CategoryPageView } from "@/components/CategoryPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Independent Houses",
  description:
    "View independent residential houses with bedrooms, bathrooms, built-up and land area, number of floors, parking, and interior specifications.",
};

export default function HousesPage() {
  return (
    <CategoryPageView
      config={{
        slug: "houses",
        heading: "Independent Houses",
        subheading:
          "Explore standalone family houses with complete details on bedrooms, bathrooms, built-up area, land area, floor counts, covered parking, and interior finishes.",
        highlights: [
          "Land & Built-up Area Details",
          "G+1 & Duplex Options",
          "Private Parking",
          "Interior Specifications",
        ],
      }}
    />
  );
}
