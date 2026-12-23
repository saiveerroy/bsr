import type { Metadata } from "next";
import { CategoryPageView } from "@/components/CategoryPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Residential Plots & Ventures",
  description:
    "Explore open residential plots with square-yard sizing, price per square yard, road width, facing direction, and venture layout details.",
};

export default function PlotsPage() {
  return (
    <CategoryPageView
      config={{
        slug: "plots",
        heading: "Residential Plots",
        subheading:
          "Compare plot sizes in square yards, price per sq. yard, venture name, internal road widths, facing directions, layout approvals, and real-time availability.",
        highlights: [
          "Plot Size in Sq. Yds",
          "Price per Sq. Yard",
          "Wide Internal Avenue Roads",
          "Clear Layout Details",
        ],
      }}
    />
  );
}
