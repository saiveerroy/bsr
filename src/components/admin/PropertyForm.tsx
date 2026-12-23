"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AlertCircle, Loader2, Plus, Save, Trash2 } from "lucide-react";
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
    if (!url.trim()) return;
    setImages((prev) => [...prev, { url: url.trim(), alt: form.title, isPrimary: prev.length === 0 }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        ...form,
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
              placeholder="e.g. Mokila, Shadnagar, Adibatla"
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
            <label className="mb-1 block text-xs font-semibold">Price (INR) *</label>
            <input
              type="number"
              required
              min={0}
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className="input-bsr"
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

      {/* Dynamic Category-Specific Fields */}
      <div className="rounded-2xl border border-emerald-200 bg-bsr-green-soft/40 p-6">
        <h2 className="text-base font-bold text-bsr-green">
          2. Dynamic Category Fields ({activeCategorySlug.toUpperCase()})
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

      {/* Overview, Description & Amenities */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-bsr-green">3. Description, Specs &amp; Amenities</h2>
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
        <h2 className="text-base font-bold text-bsr-green">
          4. Images, Video, Brochure, Floor Plan &amp; Layout Plan
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <FileUploadField
            folder="properties"
            label="Upload Property Image"
            onUploaded={(url) => addImage(url)}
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
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((img, i) => (
              <div
                key={`${img.url}-${i}`}
                className="relative overflow-hidden rounded-xl border border-slate-200"
              >
                <div className="relative h-28 bg-slate-100">
                  <Image src={img.url} alt="Property" fill className="object-cover" />
                </div>
                <div className="flex items-center justify-between bg-white px-2 py-1.5 text-[11px]">
                  <span className="font-bold text-bsr-green">{i === 0 ? "Primary" : `Photo ${i + 1}`}</span>
                  <button
                    type="button"
                    onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                    className="text-bsr-red hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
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
        <h2 className="text-base font-bold text-bsr-green">5. Publishing &amp; SEO Metadata</h2>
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
