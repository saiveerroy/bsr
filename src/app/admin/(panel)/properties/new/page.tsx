import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PropertyForm } from "@/components/admin/PropertyForm";

export default function NewPropertyPage() {
  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/admin/properties"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-bsr-muted hover:text-bsr-green"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Properties
        </Link>
        <h1 className="mt-1 text-2xl font-extrabold text-bsr-green">Add New Property</h1>
      </div>
      <PropertyForm mode="create" />
    </div>
  );
}
