import type { Metadata } from "next";
import { CategoryPageView } from "@/components/CategoryPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modern Flats & Apartments",
  description:
    "Browse 1 BHK, 2 BHK, and 3 BHK residential flats with built-up area, floor options, covered parking, amenities, and possession timelines.",
};

export default function FlatsPage() {
  return (
    <CategoryPageView
      config={{
        slug: "flats",
        heading: "Modern Flats",
        subheading:
          "Discover 1 BHK, 2 BHK, and 3 BHK apartments featuring practical built-up areas, covered parking, modern amenities, floor plans, and clear possession timelines.",
        highlights: [
          "1, 2 & 3 BHK Configurations",
          "Built-up Area & Floor Details",
          "Covered Parking & Lift",
          "Construction Status Updates",
        ],
      }}
    />
  );
}
