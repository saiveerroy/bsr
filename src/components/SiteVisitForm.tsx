"use client";

import { useState } from "react";
import { AlertCircle, CalendarCheck, CheckCircle2, Loader2 } from "lucide-react";

const TIME_SLOTS = [
  "09:30 AM – 11:00 AM",
  "11:00 AM – 12:30 PM",
  "02:00 PM – 03:30 PM",
  "03:30 PM – 05:00 PM",
  "05:00 PM – 06:30 PM",
];

type SiteVisitFormProps = {
  properties: Array<{ id: string; title: string; location: string }>;
  defaultPropertyId?: string;
  defaultPropertyName?: string;
};

export function SiteVisitForm({
  properties,
  defaultPropertyId = "",
  defaultPropertyName = "",
}: SiteVisitFormProps) {
  const minDate = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    email: "",
    propertyId: defaultPropertyId,
    propertyName: defaultPropertyName,
    preferredDate: minDate,
    preferredTime: TIME_SLOTS[0],
    visitorsCount: 2,
    requirements: "",
    website: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ bookingCode: string; message: string } | null>(
    null
  );

  const handlePropertySelect = (id: string) => {
    const found = properties.find((p) => p.id === id);
    setForm((prev) => ({
      ...prev,
      propertyId: id,
      propertyName: found?.title || "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/site-visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not schedule site visit. Please verify your details.");
        return;
      }
      setSuccess({ bookingCode: data.bookingCode, message: data.message });
    } catch {
      setError("Network error while booking site visit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-bsr-green-soft p-6 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-bsr-green" />
        <h3 className="mt-3 text-xl font-bold text-bsr-green">Site Visit Requested!</h3>
        <p className="mt-2 text-sm text-bsr-dark">{success.message}</p>
        <div className="mt-4 inline-flex rounded-xl bg-white px-4 py-2 text-sm font-bold text-bsr-red shadow-sm">
          Booking Code: {success.bookingCode}
        </div>
        <p className="mt-3 text-xs text-bsr-muted">
          Our sales coordinator will contact you shortly to confirm your appointment.
        </p>
        <button
          type="button"
          onClick={() => setSuccess(null)}
          className="btn-bsr-green mt-5 text-xs"
        >
          Book Another Site Visit
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            Customer Name <span className="text-bsr-red">*</span>
          </label>
          <input
            type="text"
            required
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            placeholder="Your full name"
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
            Email (Optional)
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="input-bsr"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            Selected Property
          </label>
          <select
            value={form.propertyId}
            onChange={(e) => handlePropertySelect(e.target.value)}
            className="input-bsr"
          >
            <option value="">General / Multiple Properties</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} — {p.location}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            Preferred Date <span className="text-bsr-red">*</span>
          </label>
          <input
            type="date"
            required
            min={minDate}
            value={form.preferredDate}
            onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
            className="input-bsr"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            Preferred Time <span className="text-bsr-red">*</span>
          </label>
          <select
            required
            value={form.preferredTime}
            onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
            className="input-bsr"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
            Number of Visitors
          </label>
          <input
            type="number"
            min={1}
            max={20}
            value={form.visitorsCount}
            onChange={(e) => setForm({ ...form, visitorsCount: Number(e.target.value) || 1 })}
            className="input-bsr max-w-[160px]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
          Additional Requirements
        </label>
        <textarea
          rows={3}
          value={form.requirements}
          onChange={(e) => setForm({ ...form, requirements: e.target.value })}
          placeholder="Pickup point request, specific plots/flats to see, language preference..."
          className="input-bsr"
        />
      </div>

      <button type="submit" disabled={submitting} className="btn-bsr-green w-full py-3">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Scheduling Site Visit...
          </>
        ) : (
          <>
            <CalendarCheck className="h-4 w-4" />
            Confirm Site Visit Request
          </>
        )}
      </button>
    </form>
  );
}
