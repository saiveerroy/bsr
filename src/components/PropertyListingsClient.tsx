"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Grid3X3,
  List,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Building2,
} from "lucide-react";
import { PropertyCard, type PropertyCardItem } from "@/components/PropertyCard";

type ListingProps = {
  categories: Array<{ id: string; name: string; slug: string }>;
  locations: string[];
  fixedCategorySlug?: string;
  savedIds?: string[];
  initialItems: PropertyCardItem[];
  initialTotal: number;
};

export function PropertyListingsClient({
  categories,
  locations,
  fixedCategorySlug,
  savedIds = [],
  initialItems,
  initialTotal,
}: ListingProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(
    fixedCategorySlug || searchParams.get("category") || ""
  );
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [minBudget, setMinBudget] = useState(searchParams.get("minBudget") || "");
  const [maxBudget, setMaxBudget] = useState(searchParams.get("maxBudget") || "");
  const [minArea, setMinArea] = useState(searchParams.get("minArea") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "latest");
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);

  const [items, setItems] = useState<PropertyCardItem[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(Math.max(1, Math.ceil(initialTotal / 9)));
  const [loading, setLoading] = useState(false);

  const fetchFiltered = useCallback(
    async (overridePage?: number) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        const activePage = overridePage ?? page;
        if (q.trim()) params.set("q", q.trim());
        const effectiveCat = fixedCategorySlug || category;
        if (effectiveCat) params.set("category", effectiveCat);
        if (location.trim()) params.set("location", location.trim());
        if (minBudget) params.set("minBudget", minBudget);
        if (maxBudget) params.set("maxBudget", maxBudget);
        if (minArea) params.set("minArea", minArea);
        if (status) params.set("status", status);
        if (sort) params.set("sort", sort);
        params.set("page", String(activePage));
        params.set("limit", "9");

        const res = await fetch(`/api/properties?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setItems(data.items || []);
          setTotal(data.pagination?.total || 0);
          setTotalPages(data.pagination?.totalPages || 1);
        }
      } finally {
        setLoading(false);
      }
    },
    [q, category, fixedCategorySlug, location, minBudget, maxBudget, minArea, status, sort, page]
  );

  // Refetch whenever sort or page changes
  useEffect(() => {
    fetchFiltered();
  }, [sort, page, category, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchFiltered(1);
  };

  const handleClear = () => {
    setQ("");
    if (!fixedCategorySlug) setCategory("");
    setLocation("");
    setMinBudget("");
    setMaxBudget("");
    setMinArea("");
    setStatus("");
    setSort("latest");
    setPage(1);
    if (!fixedCategorySlug) router.replace("/properties");
    setTimeout(() => {
      fetch(
        `/api/properties?limit=9&page=1${fixedCategorySlug ? `&category=${fixedCategorySlug}` : ""}`
      )
        .then((r) => r.json())
        .then((data) => {
          setItems(data.items || []);
          setTotal(data.pagination?.total || 0);
          setTotalPages(data.pagination?.totalPages || 1);
        });
    }, 0);
  };

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <form
        onSubmit={handleApply}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, venture, or keyword..."
              className="input-bsr pl-10"
            />
          </div>

          {!fixedCategorySlug && (
            <div className="md:col-span-2">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by category"
                className="input-bsr"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={fixedCategorySlug ? "md:col-span-4" : "md:col-span-3"}>
            <input
              type="text"
              list="filter-locations-list"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Filter by Location"
              className="input-bsr"
            />
            <datalist id="filter-locations-list">
              {locations.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <button type="submit" className="btn-bsr-red flex-1">
              Search
            </button>
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="btn-bsr-outline px-3"
              title="More Filters"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn-bsr-outline px-3"
              title="Clear Filters"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Extended Filter Row */}
        {showFilters && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-bsr-muted">
                Min Budget (INR)
              </label>
              <select
                value={minBudget}
                onChange={(e) => setMinBudget(e.target.value)}
                className="input-bsr"
              >
                <option value="">Any Minimum</option>
                <option value="2000000">₹20 Lakhs</option>
                <option value="4000000">₹40 Lakhs</option>
                <option value="6000000">₹60 Lakhs</option>
                <option value="10000000">₹1 Crore</option>
                <option value="20000000">₹2 Crore</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-bsr-muted">
                Max Budget (INR)
              </label>
              <select
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="input-bsr"
              >
                <option value="">Any Maximum</option>
                <option value="5000000">₹50 Lakhs</option>
                <option value="8000000">₹80 Lakhs</option>
                <option value="15000000">₹1.5 Crore</option>
                <option value="30000000">₹3 Crore</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-bsr-muted">
                Minimum Area
              </label>
              <input
                type="number"
                min={0}
                value={minArea}
                onChange={(e) => setMinArea(e.target.value)}
                placeholder="e.g. 200"
                className="input-bsr"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-bsr-muted">
                Availability Status
              </label>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="input-bsr"
              >
                <option value="">All Statuses</option>
                <option value="AVAILABLE">Available</option>
                <option value="UNDER_CONSTRUCTION">Under Construction</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="RESERVED">Reserved</option>
                <option value="SOLD">Sold</option>
              </select>
            </div>
          </div>
        )}
      </form>

      {/* Results Summary + Sort + Grid/List Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-bsr-muted">
          Showing <strong className="text-bsr-dark">{items.length}</strong> of{" "}
          <strong className="text-bsr-dark">{total}</strong> properties
        </p>

        <div className="flex items-center gap-2.5">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort properties"
            className="input-bsr w-auto py-2 text-xs font-semibold"
          >
            <option value="latest">Sort: Latest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 transition ${
                view === "grid"
                  ? "bg-bsr-green text-white"
                  : "text-slate-500 hover:text-bsr-dark"
              }`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-label="List view"
              className={`rounded-lg p-1.5 transition ${
                view === "list"
                  ? "bg-bsr-green text-white"
                  : "text-slate-500 hover:text-bsr-dark"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid / List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-bsr-muted">
          <Loader2 className="h-8 w-8 animate-spin text-bsr-green" />
          <p className="mt-3 text-sm font-medium">Searching properties...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <Building2 className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-bold text-bsr-dark">No matching properties found</h3>
          <p className="mt-1.5 text-sm text-bsr-muted">
            Try widening your budget, clearing location filters, or contact our advisors for custom options.
          </p>
          <button type="button" onClick={handleClear} className="btn-bsr-green mt-5">
            Reset All Filters
          </button>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              initialSaved={savedIds.includes(prop.id)}
              layout="grid"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              initialSaved={savedIds.includes(prop.id)}
              layout="list"
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-bsr-outline px-4 py-2 text-xs"
          >
            Previous
          </button>
          <span className="px-3 text-sm font-semibold text-bsr-dark">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn-bsr-outline px-4 py-2 text-xs"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
