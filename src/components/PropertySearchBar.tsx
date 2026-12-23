"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Home, Loader2, MapPin, Maximize2, Search, SlidersHorizontal } from "lucide-react";

type SearchBarProps = {
  categories: Array<{ id: string; name: string; slug: string }>;
  locations: string[];
  amenities?: Array<{ id: string; name: string }>;
};

export function PropertySearchBar({
  categories,
  locations,
  amenities = [],
}: SearchBarProps) {
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [area, setArea] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [status, setStatus] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);

  const toggleAmenity = (name: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (category) params.set("category", category);
    if (area.trim()) params.set("minArea", area.trim());
    if (minBudget) params.set("minBudget", minBudget);
    if (maxBudget) params.set("maxBudget", maxBudget);
    if (status) params.set("status", status);
    if (selectedAmenities.length > 0) params.set("amenities", selectedAmenities.join(","));

    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
    setTimeout(() => setSearching(false), 900);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-8"
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-100 bg-white p-4 shadow-floating transition-shadow duration-300 hover:shadow-[0_22px_50px_-10px_rgba(6,75,43,0.18)] sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-bsr-red">
              <Home className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-bold text-bsr-green sm:text-xl">
              Find Your Property
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-bsr-dark transition-all duration-200 hover:border-bsr-green hover:text-bsr-green active:scale-95"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {showAdvanced ? "Hide Advanced Filters" : "Advanced Filters"}
          </button>
        </div>

        {/* Primary Search Row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bsr-red" />
            <input
              type="text"
              list="bsr-locations-datalist"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g. Rajahmundry, Vidyuth Colony...)"
              className="input-bsr pl-10"
            />
            <datalist id="bsr-locations-datalist">
              {locations.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div className="relative">
            <Home className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bsr-red" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Property Type"
              className="input-bsr appearance-none pl-10 pr-8"
            >
              <option value="">All Property Types</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Maximize2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bsr-red" />
            <input
              type="number"
              min={0}
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Min Area (Sq. Yds / Sq. Ft)"
              className="input-bsr pl-10"
            />
          </div>

          <button
            type="submit"
            disabled={searching}
            className="btn-bsr-red h-[42px] w-full text-sm font-bold"
          >
            {searching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Search Properties
              </>
            )}
          </button>
        </div>

        {/* Animated Expandable Advanced Filters */}
        <AnimatePresence initial={false}>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-bsr-muted">
                      Minimum Budget (INR)
                    </label>
                    <select
                      value={minBudget}
                      onChange={(e) => setMinBudget(e.target.value)}
                      className="input-bsr"
                    >
                      <option value="">No Minimum</option>
                      <option value="2000000">₹20 Lakhs</option>
                      <option value="4000000">₹40 Lakhs</option>
                      <option value="6000000">₹60 Lakhs</option>
                      <option value="10000000">₹1 Crore</option>
                      <option value="20000000">₹2 Crore</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-bsr-muted">
                      Maximum Budget (INR)
                    </label>
                    <select
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                      className="input-bsr"
                    >
                      <option value="">No Maximum</option>
                      <option value="5000000">₹50 Lakhs</option>
                      <option value="8000000">₹80 Lakhs</option>
                      <option value="15000000">₹1.5 Crore</option>
                      <option value="30000000">₹3 Crore</option>
                      <option value="50000000">₹5 Crore</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-bsr-muted">
                      Property Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="input-bsr"
                    >
                      <option value="">Any Status</option>
                      <option value="AVAILABLE">Available</option>
                      <option value="UNDER_CONSTRUCTION">Under Construction</option>
                      <option value="UPCOMING">Upcoming</option>
                      <option value="RESERVED">Reserved</option>
                    </select>
                  </div>
                </div>

                {amenities.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold text-bsr-muted">Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {amenities.slice(0, 12).map((a) => {
                        const active = selectedAmenities.includes(a.name);
                        return (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => toggleAmenity(a.name)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition-all duration-150 active:scale-95 ${
                              active
                                ? "border-bsr-green bg-bsr-green text-white shadow-sm"
                                : "border-slate-200 bg-slate-50 text-bsr-dark hover:border-bsr-green"
                            }`}
                          >
                            {a.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </motion.div>
  );
}
