"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Percent, Plus, Save, SlidersHorizontal, Star, Trash2 } from "lucide-react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { slugify } from "@/lib/format";

type CategoryOpt = { id: string; name: string; slug: string };
type ProjectOpt = { id: string; name: string };
type AmenityOpt = { id: string; name: string };

type PropertyFormProps = {
  mode: "create" | "edit";
  initialData?: Record<string, unknown>;
};

export function PropertyForm({ mode, initialData }: PropertyFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryOpt[]>([]);
  const [projects, setProjects] = useState<ProjectOpt[]>([]);
  const [amenities, setAmenities] = useState<AmenityOpt[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: String(initialData?.title || ""),
    slug: String(initialData?.slug || ""),
    categoryId: String(initialData?.categoryId || ""),
    projectId: String(initialData?.projectId || ""),
    projectName: String(initialData?.projectName || ""),
    location: String(initialData?.location || ""),
    fullAddress: String(initialData?.fullAddress || ""),
    mapUrl: String(initialData?.mapUrl || ""),
    price: Number(initialData?.price || 0),
    originalPrice:
      initialData?.originalPrice !== null && initialData?.originalPrice !== undefined
        ? String(initialData.originalPrice)
        : "",
    discountedPrice:
      initialData?.discountedPrice !== null && initialData?.discountedPrice !== undefined
        ? String(initialData.discountedPrice)
        : "",
    pricingMode: String(initialData?.pricingMode || "STARTING"),
    isNegotiable: Boolean(initialData?.isNegotiable),
    priceOnRequest: Boolean(initialData?.priceOnRequest),
    specialOfferLabel: String(initialData?.specialOfferLabel || ""),
    priceUnit: String(initialData?.priceUnit || "Total"),
    area: Number(initialData?.area || 0),
    areaUnit: String(initialData?.areaUnit || "Sq. Yds"),
    facing: String(initialData?.facing || "East"),
    bedrooms: initialData?.bedrooms ? String(initialData.bedrooms) : "",
    bathrooms: initialData?.bathrooms ? String(initialData.bathrooms) : "",
    floors: initialData?.floors ? String(initialData.floors) : "",
    parking: String(initialData?.parking || ""),
    availableUnits: initialData?.availableUnits !== undefined ? String(initialData.availableUnits) : "1",
    totalUnits: initialData?.totalUnits ? String(initialData.totalUnits) : "",
    possessionDate: String(initialData?.possessionDate || ""),
    constructionStatus: String(initialData?.constructionStatus || ""),
    approvalDetails: String(initialData?.approvalDetails || ""),
    reraNumber: String(initialData?.reraNumber || ""),
    overview: String(initialData?.overview || ""),
    description: String(initialData?.description || ""),
    videoUrl: String(initialData?.videoUrl || ""),
    brochureUrl: String(initialData?.brochureUrl || ""),
    floorPlanUrl: String(initialData?.floorPlanUrl || ""),
    layoutPlanUrl: String(initialData?.layoutPlanUrl || ""),
    status: String(initialData?.status || "AVAILABLE"),
    isPublished: initialData?.isPublished !== false,
    isFeatured: Boolean(initialData?.isFeatured),
    seoTitle: String(initialData?.seoTitle || ""),
    seoDescription: String(initialData?.seoDescription || ""),
  });

  const [images, setImages] = useState<Array<{ url: string; alt?: string; isPrimary?: boolean }>>(
    Array.isArray(initialData?.images)
      ? (initialData.images as Array<{ url: string; alt?: string; isPrimary?: boolean }>)
      : []
  );
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [bulkUrlsOpen, setBulkUrlsOpen] = useState(false);
  const [bulkUrlsInput, setBulkUrlsInput] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    Array.isArray(initialData?.amenities)
      ? (initialData.amenities as Array<{ amenityId: string }>).map((a) => a.amenityId)
      : []
  );
  const [categoryDetails, setCategoryDetails] = useState<Record<string, string>>(
    initialData?.categoryDetails && typeof initialData.categoryDetails === "object"
      ? Object.fromEntries(
          Object.entries(initialData.categoryDetails as Record<string, unknown>).map(([k, v]) => [
            k,
            String(v ?? ""),
          ])
        )
      : {}
  );
  const [specs, setSpecs] = useState<Array<{ label: string; value: string }>>(
    Array.isArray(initialData?.specifications)
      ? (initialData.specifications as Array<{ label: string; value: string }>)
      : [{ label: "", value: "" }]
  );
  const [landmarks, setLandmarks] = useState<Array<{ name: string; distance: string }>>(
    Array.isArray(initialData?.nearbyLandmarks)
      ? (initialData.nearbyLandmarks as Array<{ name: string; distance: string }>)
      : [{ name: "", distance: "" }]
  );
  const [customVariations, setCustomVariations] = useState<
    Array<{ name: string; value: string; area: string; price: string; status: string }>
  >(
    Array.isArray(initialData?.customVariations)
      ? (initialData.customVariations as Array<Record<string, unknown>>).map((v) => ({
          name: String(v?.name || ""),
          value: String(v?.value || ""),
          area: String(v?.area || ""),
          price: String(v?.price || ""),
          status: String(v?.status || "Available"),
        }))
      : []
  );

  useEffect(() => {
    Promise.all([
      fetch("/api/categories?all=true").then((r) => r.json()),
      fetch("/api/projects?admin=true").then((r) => r.json()),
      fetch("/api/amenities").then((r) => r.json()),
    ]).then(([catRes, projRes, amRes]) => {
      const cats = catRes.items || [];
      setCategories(cats);
      setProjects(projRes.items || []);
      setAmenities(amRes.items || []);
      if (!initialData?.categoryId && cats[0]?.id) {
        setForm((prev) => ({ ...prev, categoryId: cats[0].id }));
      }
    });
  }, [initialData?.categoryId]);

  const activeCategorySlug =
    categories.find((c) => c.id === form.categoryId)?.slug || "plots";

  const setCatDetail = (key: string, val: string) =>
    setCategoryDetails((prev) => ({ ...prev, [key]: val }));

  const addImage = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, { url: trimmed, alt: form.title, isPrimary: prev.length === 0 }]);
  };

  const addImages = (urls: string[]) => {
    const clean = urls.map((u) => u.trim()).filter(Boolean);
    if (clean.length === 0) return;
    setImages((prev) => [
      ...prev,
      ...clean.map((url, idx) => ({
        url,
        alt: form.title,
        isPrimary: prev.length === 0 && idx === 0,
      })),
    ]);
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setImages(next.map((img, i) => ({ ...img, isPrimary: i === 0 })));
  };

  const setPrimaryImage = (idx: number) => {
    if (idx === 0) return;
    moveImage(idx, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const origNum = form.originalPrice.trim() ? Number(form.originalPrice) : null;
      const discNum = form.discountedPrice.trim() ? Number(form.discountedPrice) : null;
      const payload = {
        ...form,
        originalPrice: origNum && Number.isFinite(origNum) && origNum > 0 ? origNum : null,
        discountedPrice: discNum && Number.isFinite(discNum) && discNum > 0 ? discNum : null,
        specialOfferLabel: form.specialOfferLabel.trim() || null,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
        floors: form.floors ? Number(form.floors) : null,
        availableUnits: form.availableUnits ? Number(form.availableUnits) : 0,
        totalUnits: form.totalUnits ? Number(form.totalUnits) : null,
        amenityIds: selectedAmenities,
        images: images.map((img, i) => ({ ...img, sortOrder: i, isPrimary: i === 0 })),
        categoryDetails,
        specifications: specs.filter((s) => s.label.trim() && s.value.trim()),
        nearbyLandmarks: landmarks.filter((l) => l.name.trim() && l.distance.trim()),
        customVariations: customVariations
          .filter((v) => v.name.trim() && v.value.trim())
          .map((v) => ({
            name: v.name.trim(),
            value: v.value.trim(),
            area: v.area.trim() || undefined,
            price: v.price.trim() || undefined,
            status: v.status.trim() || undefined,
          })),
      };

      const url =
        mode === "edit" ? `/api/properties/${initialData?.id}` : "/api/properties";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save property. Check required fields.");
        return;
      }

      router.push("/admin/properties");
      router.refresh();
    } catch {
      setError("Network error while saving property.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Core Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-bsr-green">1. Basic Property Details</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Property Name *</label>
            <input
              required
              value={form.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value,
                  slug: mode === "create" ? slugify(e.target.value) : form.slug,
                })
              }
              className="input-bsr"
              placeholder="e.g. BSR Green Valley East Plot — 200 Sq. Yds"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">URL Slug</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="input-bsr"
              placeholder="auto-generated-from-title"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Property Category *</label>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="input-bsr"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Linked Project (Optional)</label>
            <select
              value={form.projectId}
              onChange={(e) => {
                const proj = projects.find((p) => p.id === e.target.value);
                setForm({
                  ...form,
                  projectId: e.target.value,
                  projectName: proj?.name || form.projectName,
                });
              }}
              className="input-bsr"
            >
              <option value="">Standalone / None</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Venture / Project Name</label>
            <input
              value={form.projectName}
              onChange={(e) => setForm({ ...form, projectName: e.target.value })}
              className="input-bsr"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Location *</label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-bsr"
              placeholder="e.g. Rajahmundry, East Godavari"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Full Address</label>
            <input
              value={form.fullAddress}
              onChange={(e) => setForm({ ...form, fullAddress: e.target.value })}
              className="input-bsr"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Base / Starting Price (INR)</label>
            <input
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className="input-bsr"
              placeholder="0 if Price on Request"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Price Unit</label>
            <select
              value={form.priceUnit}
              onChange={(e) => setForm({ ...form, priceUnit: e.target.value })}
              className="input-bsr"
            >
              <option value="Total">Total Price</option>
              <option value="Sq. Yd">Per Sq. Yard</option>
              <option value="Sq. Ft">Per Sq. Ft</option>
              <option value="Acre">Per Acre</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Pricing Mode</label>
            <select
              value={form.pricingMode}
              onChange={(e) => setForm({ ...form, pricingMode: e.target.value })}
              className="input-bsr"
            >
              <option value="STARTING">Starting Price</option>
              <option value="FIXED">Fixed Price</option>
              <option value="DISCOUNT">Discount-Based Offer</option>
              <option value="NEGOTIABLE">Negotiable</option>
              <option value="PRICE_ON_REQUEST">Price on Request</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Area &amp; Unit *</label>
            <div className="flex gap-2">
              <input
                type="number"
                required
                min={0}
                step="any"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: Number(e.target.value) })}
                className="input-bsr flex-1"
              />
              <select
                value={form.areaUnit}
                onChange={(e) => setForm({ ...form, areaUnit: e.target.value })}
                className="input-bsr w-28"
              >
                <option value="Sq. Yds">Sq. Yds</option>
                <option value="Sq. Ft">Sq. Ft</option>
                <option value="Acre">Acre</option>
                <option value="Guntas">Guntas</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Facing</label>
            <select
              value={form.facing}
              onChange={(e) => setForm({ ...form, facing: e.target.value })}
              className="input-bsr"
            >
              <option value="">Select Facing</option>
              {["East", "West", "North", "South", "North-East", "South-East", "Corner"].map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Property Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input-bsr"
            >
              <option value="AVAILABLE">Available</option>
              <option value="UNDER_CONSTRUCTION">Under Construction</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="RESERVED">Reserved</option>
              <option value="SOLD">Sold</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Available Units</label>
            <input
              type="number"
              min={0}
              value={form.availableUnits}
              onChange={(e) => setForm({ ...form, availableUnits: e.target.value })}
              className="input-bsr"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Bedrooms (if residential)</label>
            <input
              type="number"
              min={0}
              value={form.bedrooms}
              onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
              className="input-bsr"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Bathrooms</label>
            <input
              type="number"
              min={0}
              value={form.bathrooms}
              onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
              className="input-bsr"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Floors / Parking</label>
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                placeholder="Floors"
                value={form.floors}
                onChange={(e) => setForm({ ...form, floors: e.target.value })}
                className="input-bsr w-24"
              />
              <input
                placeholder="Parking info"
                value={form.parking}
                onChange={(e) => setForm({ ...form, parking: e.target.value })}
                className="input-bsr flex-1"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Approval Details</label>
            <input
              value={form.approvalDetails}
              onChange={(e) => setForm({ ...form, approvalDetails: e.target.value })}
              className="input-bsr"
              placeholder="Verified approval info"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">RERA Registration (if applicable)</label>
            <input
              value={form.reraNumber}
              onChange={(e) => setForm({ ...form, reraNumber: e.target.value })}
              className="input-bsr"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Google Maps Embed / Link</label>
            <input
              value={form.mapUrl}
              onChange={(e) => setForm({ ...form, mapUrl: e.target.value })}
              className="input-bsr"
              placeholder="https://www.google.com/maps/embed?..."
            />
          </div>
        </div>
      </div>

      {/* Discount & Pricing Model Configuration */}
      <div className="rounded-2xl border border-orange-200 bg-orange-50/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Percent className="h-4 w-4 text-bsr-orange" />
            <h2 className="text-base font-bold text-bsr-green">
              2. Discount &amp; Pricing Model Configuration
            </h2>
          </div>
          {(() => {
            const orig = Number(form.originalPrice || 0);
            const disc = Number(form.discountedPrice || 0);
            if (orig > 0 && disc > 0 && orig > disc && !form.priceOnRequest) {
              const pct = Math.round(((orig - disc) / orig) * 100);
              return (
                <span className="rounded-full bg-bsr-red px-3 py-1 text-xs font-bold text-white">
                  Live Preview: {pct}% OFF
                </span>
              );
            }
            return (
              <span className="text-[11px] font-medium text-bsr-muted">
                No discount badge shown unless Original &gt; Discounted
              </span>
            );
          })()}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Original Price (INR, optional)</label>
            <input
              type="number"
              min={0}
              value={form.originalPrice}
              onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
              placeholder="Leave blank if no discount"
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Discounted Offer Price (INR)</label>
            <input
              type="number"
              min={0}
              value={form.discountedPrice}
              onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
              placeholder="Must be less than original"
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Special Offer Label (optional)</label>
            <input
              value={form.specialOfferLabel}
              onChange={(e) => setForm({ ...form, specialOfferLabel: e.target.value })}
              placeholder="e.g. Limited Period Offer"
              className="input-bsr"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-xs font-semibold text-bsr-dark">
            <input
              type="checkbox"
              checked={form.isNegotiable}
              onChange={(e) => setForm({ ...form, isNegotiable: e.target.checked })}
              className="h-4 w-4 rounded text-bsr-green"
            />
            Negotiable Price
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-bsr-dark">
            <input
              type="checkbox"
              checked={form.priceOnRequest}
              onChange={(e) => setForm({ ...form, priceOnRequest: e.target.checked })}
              className="h-4 w-4 rounded text-bsr-orange"
            />
            Price on Request (Hides amount publicly)
          </label>
        </div>
      </div>

      {/* Dynamic Category-Specific Fields */}
      <div className="rounded-2xl border border-emerald-200 bg-bsr-green-soft/40 p-6">
        <h2 className="text-base font-bold text-bsr-green">
          3. Dynamic Category Fields ({activeCategorySlug.toUpperCase()})
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeCategorySlug === "plots" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold">Price per Sq. Yard (INR)</label>
                <input
                  value={categoryDetails.pricePerSqYd || ""}
                  onChange={(e) => setCatDetail("pricePerSqYd", e.target.value)}
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Plot Dimensions</label>
                <input
                  value={categoryDetails.plotDimensions || ""}
                  onChange={(e) => setCatDetail("plotDimensions", e.target.value)}
                  placeholder="e.g. 30 x 50 ft"
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Available Plot Numbers</label>
                <input
                  value={categoryDetails.availablePlotNumbers || ""}
                  onChange={(e) => setCatDetail("availablePlotNumbers", e.target.value)}
                  placeholder="e.g. 12, 15, 24"
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Road Width</label>
                <input
                  value={categoryDetails.roadWidth || ""}
                  onChange={(e) => setCatDetail("roadWidth", e.target.value)}
                  placeholder="e.g. 40 Feet"
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Layout Approval</label>
                <input
                  value={categoryDetails.layoutApproval || ""}
                  onChange={(e) => setCatDetail("layoutApproval", e.target.value)}
                  className="input-bsr"
                />
              </div>
            </>
          )}

          {activeCategorySlug === "flats" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold">BHK Configuration</label>
                <input
                  value={categoryDetails.bhkConfig || ""}
                  onChange={(e) => setCatDetail("bhkConfig", e.target.value)}
                  placeholder="e.g. 2 BHK / 3 BHK"
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Floor Number</label>
                <input
                  value={categoryDetails.floorNumber || ""}
                  onChange={(e) => setCatDetail("floorNumber", e.target.value)}
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Floor Selection Options</label>
                <input
                  value={categoryDetails.floorSelection || ""}
                  onChange={(e) => setCatDetail("floorSelection", e.target.value)}
                  placeholder="e.g. 1st–5th Floors Available"
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Possession Date</label>
                <input
                  value={form.possessionDate}
                  onChange={(e) => setForm({ ...form, possessionDate: e.target.value })}
                  placeholder="e.g. Dec 2026 / Ready to Move"
                  className="input-bsr"
                />
              </div>
            </>
          )}

          {(activeCategorySlug === "houses" || activeCategorySlug === "villas") && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold">Land / Plot Area</label>
                <input
                  value={categoryDetails.plotArea || categoryDetails.landArea || ""}
                  onChange={(e) => setCatDetail("plotArea", e.target.value)}
                  placeholder="e.g. 250 Sq. Yds"
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Built-up Area</label>
                <input
                  value={categoryDetails.builtUpArea || ""}
                  onChange={(e) => setCatDetail("builtUpArea", e.target.value)}
                  placeholder="e.g. 3,200 Sq. Ft"
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Interior Specifications</label>
                <input
                  value={categoryDetails.interiorSpecs || ""}
                  onChange={(e) => setCatDetail("interiorSpecs", e.target.value)}
                  className="input-bsr"
                />
              </div>
            </>
          )}

          {activeCategorySlug === "farmlands" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold">Price per Acre (INR)</label>
                <input
                  value={categoryDetails.pricePerAcre || ""}
                  onChange={(e) => setCatDetail("pricePerAcre", e.target.value)}
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Land Parcel Size</label>
                <input
                  value={categoryDetails.landParcelSize || ""}
                  onChange={(e) => setCatDetail("landParcelSize", e.target.value)}
                  placeholder="e.g. 0.5 Acre / 1 Acre Parcels"
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Soil Details</label>
                <input
                  value={categoryDetails.soilDetails || ""}
                  onChange={(e) => setCatDetail("soilDetails", e.target.value)}
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Water Availability</label>
                <input
                  value={categoryDetails.waterAvailability || ""}
                  onChange={(e) => setCatDetail("waterAvailability", e.target.value)}
                  className="input-bsr"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Road Connectivity</label>
                <input
                  value={categoryDetails.roadConnectivity || ""}
                  onChange={(e) => setCatDetail("roadConnectivity", e.target.value)}
                  className="input-bsr"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Plantation Info</label>
                <input
                  value={categoryDetails.plantationInfo || ""}
                  onChange={(e) => setCatDetail("plantationInfo", e.target.value)}
                  className="input-bsr"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Property Variations ("Others") & Custom Attributes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-bsr-green" />
            <div>
              <h2 className="text-base font-bold text-bsr-green">
                4. Property Variations (&ldquo;Others&rdquo;) &amp; Custom Attributes
              </h2>
              <p className="text-xs text-bsr-muted">
                Define plot dimensions, plot numbers, BHK options, floors, or custom parcel attributes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setCustomVariations((prev) => [
                ...prev,
                { name: "", value: "", area: "", price: "", status: "Available" },
              ])
            }
            className="btn-bsr-outline px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Variation Row
          </button>
        </div>

        {customVariations.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-bsr-bg px-4 py-4 text-xs text-bsr-muted">
            No custom variations added yet. Click &ldquo;Add Variation Row&rdquo; to configure plot sizes, BHK units, floors, or parcel options.
          </p>
        ) : (
          <div className="space-y-2.5">
            {customVariations.map((row, i) => (
              <div
                key={i}
                className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-bsr-bg/60 p-3 sm:grid-cols-12"
              >
                <input
                  placeholder="Attribute (e.g. Plot Dimensions)"
                  value={row.name}
                  onChange={(e) => {
                    const next = [...customVariations];
                    next[i].name = e.target.value;
                    setCustomVariations(next);
                  }}
                  className="input-bsr sm:col-span-3"
                />
                <input
                  placeholder="Option / Value (e.g. 30x50 ft)"
                  value={row.value}
                  onChange={(e) => {
                    const next = [...customVariations];
                    next[i].value = e.target.value;
                    setCustomVariations(next);
                  }}
                  className="input-bsr sm:col-span-3"
                />
                <input
                  placeholder="Area (optional)"
                  value={row.area}
                  onChange={(e) => {
                    const next = [...customVariations];
                    next[i].area = e.target.value;
                    setCustomVariations(next);
                  }}
                  className="input-bsr sm:col-span-2"
                />
                <input
                  placeholder="Price (optional)"
                  value={row.price}
                  onChange={(e) => {
                    const next = [...customVariations];
                    next[i].price = e.target.value;
                    setCustomVariations(next);
                  }}
                  className="input-bsr sm:col-span-2"
                />
                <div className="flex items-center gap-1.5 sm:col-span-2">
                  <input
                    placeholder="Status"
                    value={row.status}
                    onChange={(e) => {
                      const next = [...customVariations];
                      next[i].status = e.target.value;
                      setCustomVariations(next);
                    }}
                    className="input-bsr flex-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setCustomVariations((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    className="rounded-lg border border-red-200 bg-white p-2 text-bsr-red hover:bg-red-50"
                    title="Remove variation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Overview, Description & Amenities */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-bsr-green">5. Description, Specs &amp; Amenities</h2>
        <div>
          <label className="mb-1 block text-xs font-semibold">Short Overview</label>
          <textarea
            rows={2}
            value={form.overview}
            onChange={(e) => setForm({ ...form, overview: e.target.value })}
            className="input-bsr"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Detailed Description *</label>
          <textarea
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-bsr"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold">Amenities</label>
          <div className="flex flex-wrap gap-2">
            {amenities.map((a) => {
              const checked = selectedAmenities.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() =>
                    setSelectedAmenities((prev) =>
                      prev.includes(a.id) ? prev.filter((id) => id !== a.id) : [...prev, a.id]
                    )
                  }
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    checked
                      ? "border-bsr-green bg-bsr-green text-white"
                      : "border-slate-200 bg-slate-50 text-bsr-dark hover:border-bsr-green"
                  }`}
                >
                  {a.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Specs & Landmarks */}
        <div className="grid grid-cols-1 gap-5 pt-2 md:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold">Specifications</label>
              <button
                type="button"
                onClick={() => setSpecs([...specs, { label: "", value: "" }])}
                className="text-xs font-bold text-bsr-green"
              >
                + Add Row
              </button>
            </div>
            <div className="space-y-2">
              {specs.map((sp, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    placeholder="Label"
                    value={sp.label}
                    onChange={(e) => {
                      const next = [...specs];
                      next[i].label = e.target.value;
                      setSpecs(next);
                    }}
                    className="input-bsr"
                  />
                  <input
                    placeholder="Value"
                    value={sp.value}
                    onChange={(e) => {
                      const next = [...specs];
                      next[i].value = e.target.value;
                      setSpecs(next);
                    }}
                    className="input-bsr"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold">Nearby Landmarks</label>
              <button
                type="button"
                onClick={() => setLandmarks([...landmarks, { name: "", distance: "" }])}
                className="text-xs font-bold text-bsr-green"
              >
                + Add Row
              </button>
            </div>
            <div className="space-y-2">
              {landmarks.map((lm, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    placeholder="Landmark Name"
                    value={lm.name}
                    onChange={(e) => {
                      const next = [...landmarks];
                      next[i].name = e.target.value;
                      setLandmarks(next);
                    }}
                    className="input-bsr"
                  />
                  <input
                    placeholder="Distance (e.g. 10 mins)"
                    value={lm.distance}
                    onChange={(e) => {
                      const next = [...landmarks];
                      next[i].distance = e.target.value;
                      setLandmarks(next);
                    }}
                    className="input-bsr w-40"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Media, Documents & Plans */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-bsr-green">
              6. Multiple Images, Video, Brochure, Floor Plan &amp; Layout Plan
            </h2>
            <p className="text-xs text-bsr-muted">
              Select multiple photos at once, reorder them, choose the primary cover photo, or add bulk URLs.
            </p>
          </div>
          <span className="rounded-full bg-bsr-green-soft px-3 py-1 text-xs font-bold text-bsr-green">
            {images.length} {images.length === 1 ? "Image" : "Images"} Attached
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <FileUploadField
            folder="properties"
            multiple
            label="Upload Multiple Images"
            onUploaded={(url) => addImage(url)}
            onUploadedMultiple={(urls) => addImages(urls)}
          />
          <div className="flex flex-1 gap-2 min-w-[240px]">
            <input
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Or paste image URL (/images/... or https://...)"
              className="input-bsr"
            />
            <button
              type="button"
              onClick={() => {
                addImage(imageUrlInput);
                setImageUrlInput("");
              }}
              className="btn-bsr-outline px-3 text-xs"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
          <button
            type="button"
            onClick={() => setBulkUrlsOpen((v) => !v)}
            className="btn-bsr-outline px-3 py-2 text-xs"
          >
            {bulkUrlsOpen ? "Hide Bulk URLs" : "Add Bulk URLs"}
          </button>
        </div>

        {bulkUrlsOpen && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-bsr-bg p-3">
            <label className="block text-xs font-semibold text-bsr-dark">
              Paste multiple image URLs (one per line)
            </label>
            <textarea
              rows={3}
              value={bulkUrlsInput}
              onChange={(e) => setBulkUrlsInput(e.target.value)}
              placeholder={"/images/venture-plots-gate.jpg\n/images/venture-plots-layout.jpg\n/images/venture-plots-park.jpg"}
              className="input-bsr text-xs"
            />
            <button
              type="button"
              onClick={() => {
                addImages(bulkUrlsInput.split(/\r?\n/));
                setBulkUrlsInput("");
                setBulkUrlsOpen(false);
              }}
              className="btn-bsr-green px-4 py-1.5 text-xs"
            >
              Add All URLs
            </button>
          </div>
        )}

        {images.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {images.map((img, i) => (
              <div
                key={`${img.url}-${i}`}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative h-28 bg-slate-100">
                  <Image src={img.url} alt={img.alt || "Property"} fill className="object-cover" />
                  <span
                    className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold shadow ${
                      i === 0 ? "bg-bsr-green text-white" : "bg-black/60 text-white"
                    }`}
                  >
                    {i === 0 ? "Primary Cover" : `Photo ${i + 1}`}
                  </span>
                </div>
                <div className="space-y-2 p-2">
                  <input
                    value={img.alt || ""}
                    onChange={(e) => {
                      const next = [...images];
                      next[i] = { ...next[i], alt: e.target.value };
                      setImages(next);
                    }}
                    placeholder="Caption / alt text"
                    className="input-bsr py-1 text-[11px]"
                  />
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={i === 0}
                        onClick={() => moveImage(i, i - 1)}
                        className="rounded border border-slate-200 p-1 text-bsr-dark hover:border-bsr-green disabled:opacity-35"
                        title="Move left"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={i === images.length - 1}
                        onClick={() => moveImage(i, i + 1)}
                        className="rounded border border-slate-200 p-1 text-bsr-dark hover:border-bsr-green disabled:opacity-35"
                        title="Move right"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      {i !== 0 && (
                        <button
                          type="button"
                          onClick={() => setPrimaryImage(i)}
                          className="inline-flex items-center gap-1 rounded border border-bsr-green/30 bg-bsr-green-soft px-1.5 py-0.5 text-[10px] font-bold text-bsr-green hover:bg-bsr-green hover:text-white"
                          title="Set as primary cover photo"
                        >
                          <Star className="h-2.5 w-2.5" /> Primary
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setImages(
                          images
                            .filter((_, idx) => idx !== i)
                            .map((item, idx) => ({ ...item, isPrimary: idx === 0 }))
                        )
                      }
                      className="rounded p-1 text-bsr-red hover:bg-red-50"
                      title="Remove photo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Video Tour URL (YouTube)</label>
            <input
              value={form.videoUrl}
              onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Brochure PDF URL</label>
            <div className="flex gap-2">
              <input
                value={form.brochureUrl}
                onChange={(e) => setForm({ ...form, brochureUrl: e.target.value })}
                className="input-bsr flex-1"
              />
              <FileUploadField
                folder="documents"
                allowDocuments
                label="Upload PDF"
                onUploaded={(url) => setForm({ ...form, brochureUrl: url })}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Floor Plan (Image/PDF)</label>
            <div className="flex gap-2">
              <input
                value={form.floorPlanUrl}
                onChange={(e) => setForm({ ...form, floorPlanUrl: e.target.value })}
                className="input-bsr flex-1"
              />
              <FileUploadField
                folder="documents"
                allowDocuments
                label="Upload"
                onUploaded={(url) => setForm({ ...form, floorPlanUrl: url })}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Layout Plan (Image/PDF)</label>
            <div className="flex gap-2">
              <input
                value={form.layoutPlanUrl}
                onChange={(e) => setForm({ ...form, layoutPlanUrl: e.target.value })}
                className="input-bsr flex-1"
              />
              <FileUploadField
                folder="documents"
                allowDocuments
                label="Upload"
                onUploaded={(url) => setForm({ ...form, layoutPlanUrl: url })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Visibility & SEO */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-bsr-green">7. Publishing &amp; SEO Metadata</h2>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              className="h-4 w-4 rounded text-bsr-green"
            />
            Published (Visible on Customer Website)
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="h-4 w-4 rounded text-bsr-orange"
            />
            Mark as Featured Property
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">SEO Title</label>
            <input
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">SEO Description</label>
            <input
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="input-bsr"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/properties")}
          className="btn-bsr-outline"
        >
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-bsr-red px-7">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {mode === "edit" ? "Update Property" : "Create Property"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
