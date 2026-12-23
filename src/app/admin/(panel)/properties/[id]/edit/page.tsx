import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PropertyForm } from "@/components/admin/PropertyForm";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      amenities: true,
    },
  });

  if (!property) notFound();

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/admin/properties"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-bsr-muted hover:text-bsr-green"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Properties
        </Link>
        <h1 className="mt-1 text-2xl font-extrabold text-bsr-green">
          Edit Property: {property.title}
        </h1>
      </div>
      <PropertyForm
        mode="edit"
        initialData={JSON.parse(JSON.stringify(property))}
      />
    </div>
  );
}
