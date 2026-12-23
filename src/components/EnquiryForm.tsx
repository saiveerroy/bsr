"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send, AlertCircle } from "lucide-react";

type EnquiryFormProps = {
  properties?: Array<{ id: string; title: string; category?: { name: string } }>;
  defaultPropertyId?: string;
  defaultPropertyName?: string;
  defaultCategory?: string;
  defaultLocation?: string;
  source?: string;
  compact?: boolean;
};

const BUDGET_OPTIONS = [
  "Under ₹30 Lakhs",
  "₹30 Lakhs – ₹50 Lakhs",
  "₹50 Lakhs – ₹80 Lakhs",
  "₹80 Lakhs – ₹1.2 Crore",
  "₹1.2 Crore – ₹2.5 Crore",
  "Above ₹2.5 Crore",
];

const CATEGORIES = ["Plots", "Flats", "Houses", "Villas", "Farmlands", "Commercial / General"];

export function EnquiryForm({
  properties = [],
  defaultPropertyId = "",
  defaultPropertyName = "",
  defaultCategory = "",
  defaultLocation = "",
  source = "WEBSITE",
  compact = false,
}: EnquiryFormProps) {
  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    whatsapp: "",
    email: "",
    propertyId: defaultPropertyId,
    propertyName: defaultPropertyName,
    categoryName: defaultCategory,
    preferredLocation: defaultLocation,
    budgetRange: "",
    message: "",
    contactConsent: true,
    website: "", // honeypot
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ trackingId: string; message: string } | null>(null);

  const handlePropertyChange = (id: string) => {
    const found = properties.find((p) => p.id === id);
    setForm((prev) => ({
      ...prev,
      propertyId: id,
      propertyName: found?.title || "",
      categoryName: found?.category?.name || prev.categoryName,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check the required fields and try again.");
        return;
      }
      setSuccess({ trackingId: data.trackingId, message: data.message });
      setForm({
        fullName: "",
        mobile: "",
        whatsapp: "",
        email: "",
        propertyId: defaultPropertyId,
        propertyName: defaultPropertyName,
        categoryName: defaultCategory,
        preferredLocation: defaultLocation,
        budgetRange: "",
        message: "",
        contactConsent: true,
        website: "",
      });
    } catch {
      setError("Network error while submitting enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-bsr-green-soft p-6 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-bsr-green" />
        <h3 className="mt-3 text-xl font-bold text-bsr-green">
          Enquiry Submitted Successfully
        </h3>
        <p className="mt-2 text-sm text-bsr-dark">{success.message}</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-bsr-red shadow-sm">
          Tracking ID: {success.trackingId}
        </div>
        <div className="mt-5">
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="btn-bsr-green text-xs"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot for spam protection */}
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            Full Name <span className="text-bsr-red">*</span>
          </label>
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Enter your full name"
            className="input-bsr"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            Mobile Number <span className="text-bsr-red">*</span>
          </label>
          <input
            type="tel"
            required
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            placeholder="+91 98XXX XXXXX"
            className="input-bsr"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            WhatsApp Number
          </label>
          <input
            type="tel"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            placeholder="Same as mobile if left blank"
            className="input-bsr"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            Email Address
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="input-bsr"
          />
        </div>

        {!compact && properties.length > 0 && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
              Interested Property
            </label>
            <select
              value={form.propertyId}
              onChange={(e) => handlePropertyChange(e.target.value)}
              className="input-bsr"
            >
              <option value="">Select a property (Optional)</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            Property Category
          </label>
          <select
            value={form.categoryName}
            onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
            className="input-bsr"
          >
            <option value="">Select Category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {!compact && (
          <>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
                Preferred Location
              </label>
              <input
                type="text"
                value={form.preferredLocation}
                onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })}
                placeholder="e.g. Mokila, Shadnagar, Adibatla"
                className="input-bsr"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
                Budget Range
              </label>
              <select
                value={form.budgetRange}
                onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                className="input-bsr"
              >
                <option value="">Select Budget Range</option>
                {BUDGET_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
          Message / Requirements
        </label>
        <textarea
          rows={compact ? 3 : 4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Tell us about your preferred plot size, BHK configuration, or questions..."
          className="input-bsr"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-bsr-muted">
        <input
          type="checkbox"
          required
          checked={form.contactConsent}
          onChange={(e) => setForm({ ...form, contactConsent: e.target.checked })}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-bsr-green focus:ring-bsr-green"
        />
        <span>
          I agree to be contacted by BSR Developers via phone, WhatsApp, or email regarding
          this property enquiry.
        </span>
      </label>

      <button type="submit" disabled={submitting} className="btn-bsr-red w-full py-3">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Enquiry...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Enquiry
          </>
        )}
      </button>
    </form>
  );
}
