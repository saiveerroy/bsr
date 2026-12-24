"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  FileEdit,
  Headphones,
  Heart,
  History,
  Loader2,
  LogOut,
  User,
} from "lucide-react";
import { PropertyCard, type PropertyCardItem } from "@/components/PropertyCard";
import { formatDate, humanizeEnum, statusBadgeStyle } from "@/lib/format";

type DashboardData = {
  customer: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    whatsapp: string | null;
    address: string | null;
  };
  savedProperties: PropertyCardItem[];
  enquiries: Array<{
    id: string;
    trackingId: string;
    propertyName: string | null;
    categoryName: string | null;
    status: string;
    createdAt: string;
    message: string | null;
  }>;
  siteVisits: Array<{
    id: string;
    bookingCode: string;
    propertyName: string | null;
    preferredDate: string;
    preferredTime: string;
    visitorsCount: number;
    status: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    createdAt: string;
    isRead: boolean;
    link: string | null;
  }>;
  searchHistory: Array<{
    id: string;
    query: string | null;
    category: string | null;
    location: string | null;
    createdAt: string;
  }>;
};

function AccountDashboardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(searchParams.get("tab") || "profile");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    address: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    fetch("/api/customer/dashboard")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login?next=/account");
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (!json) return;
        setData(json);
        setProfileForm({
          name: json.customer.name || "",
          phone: json.customer.phone || "",
          whatsapp: json.customer.whatsapp || "",
          address: json.customer.address || "",
        });
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      if (res.ok) {
        const json = await res.json();
        setData((prev) => (prev ? { ...prev, customer: json.user } : prev));
        setProfileSaved(true);
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-bsr-muted">
        <Loader2 className="h-8 w-8 animate-spin text-bsr-green" />
        <p className="mt-3 text-sm">Loading your account...</p>
      </div>
    );
  }

  if (!data) return null;

  const tabs = [
    { id: "profile", label: "My Profile", icon: User },
    { id: "saved", label: `Saved (${data.savedProperties.length})`, icon: Heart },
    { id: "enquiries", label: `My Enquiries (${data.enquiries.length})`, icon: FileEdit },
    { id: "visits", label: `Site Visits (${data.siteVisits.length})`, icon: CalendarCheck },
    { id: "notifications", label: `Notifications (${data.notifications.length})`, icon: Bell },
    { id: "history", label: "Search History", icon: History },
    { id: "support", label: "Help & Support", icon: Headphones },
  ];

  return (
    <div className="bg-bsr-bg pb-16">
      <section className="bg-bsr-green py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">
              Customer Portal
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Welcome, {data.customer.name}
            </h1>
            <p className="mt-1 text-xs text-emerald-100/80">{data.customer.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0D8A4B]"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar Menu */}
          <aside className="lg:col-span-3">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                      active
                        ? "bg-bsr-green text-white"
                        : "text-bsr-dark hover:bg-bsr-green-soft/60 hover:text-bsr-green"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Tab Content */}
          <div className="lg:col-span-9">
            {tab === "profile" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">My Profile</h2>
                {profileSaved && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2.5 text-xs font-bold text-bsr-green">
                    <CheckCircle2 className="h-4 w-4" /> Profile updated successfully.
                  </div>
                )}
                <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="input-bsr"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">Email</label>
                    <input
                      type="email"
                      disabled
                      value={data.customer.email || ""}
                      className="input-bsr bg-slate-50 text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">Mobile Number</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="input-bsr"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">WhatsApp Number</label>
                    <input
                      type="tel"
                      value={profileForm.whatsapp}
                      onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })}
                      className="input-bsr"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">Address</label>
                    <input
                      type="text"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                      placeholder="City / Address"
                      className="input-bsr"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" disabled={savingProfile} className="btn-bsr-green">
                      {savingProfile ? "Saving..." : "Save Profile Changes"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {tab === "saved" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-bsr-green">Saved Properties</h2>
                {data.savedProperties.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-bsr-muted">
                    You have not saved any properties yet.{" "}
                    <Link href="/properties" className="font-bold text-bsr-red hover:underline">
                      Explore Properties
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {data.savedProperties.map((prop) => (
                      <PropertyCard key={prop.id} property={prop} initialSaved />
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "enquiries" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-bsr-green">My Enquiries</h2>
                  <Link href="/enquiry" className="btn-bsr-red py-2 text-xs">
                    New Enquiry
                  </Link>
                </div>
                {data.enquiries.length === 0 ? (
                  <p className="mt-6 text-sm text-bsr-muted">No enquiries submitted yet.</p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {data.enquiries.map((e) => (
                      <div
                        key={e.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-bsr-bg p-4"
                      >
                        <div>
                          <span className="text-xs font-bold text-bsr-red">{e.trackingId}</span>
                          <p className="font-bold text-bsr-dark">
                            {e.propertyName || e.categoryName || "Property Enquiry"}
                          </p>
                          <p className="text-xs text-bsr-muted">
                            Submitted on {formatDate(e.createdAt)}
                          </p>
                        </div>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-bold ${statusBadgeStyle(
                            e.status
                          )}`}
                        >
                          {humanizeEnum(e.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "visits" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-bsr-green">My Site Visits</h2>
                  <Link href="/site-visit" className="btn-bsr-green py-2 text-xs">
                    Book Visit
                  </Link>
                </div>
                {data.siteVisits.length === 0 ? (
                  <p className="mt-6 text-sm text-bsr-muted">No site visits booked yet.</p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {data.siteVisits.map((v) => (
                      <div
                        key={v.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-bsr-bg p-4"
                      >
                        <div>
                          <span className="text-xs font-bold text-bsr-green">{v.bookingCode}</span>
                          <p className="font-bold text-bsr-dark">
                            {v.propertyName || "General Site Visit"}
                          </p>
                          <p className="text-xs text-bsr-muted">
                            {formatDate(v.preferredDate)} • {v.preferredTime} ({v.visitorsCount} visitors)
                          </p>
                        </div>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-bold ${statusBadgeStyle(
                            v.status
                          )}`}
                        >
                          {humanizeEnum(v.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "notifications" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">Notifications</h2>
                {data.notifications.length === 0 ? (
                  <p className="mt-5 text-sm text-bsr-muted">You are all caught up.</p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {data.notifications.map((n) => (
                      <div key={n.id} className="rounded-xl border border-slate-100 bg-bsr-bg p-4">
                        <p className="text-sm font-bold text-bsr-dark">{n.title}</p>
                        <p className="mt-1 text-xs text-bsr-muted">{n.message}</p>
                        <p className="mt-1.5 text-[11px] text-slate-400">
                          {formatDate(n.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "history" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-bsr-green">Recent Search History</h2>
                {data.searchHistory.length === 0 ? (
                  <p className="mt-5 text-sm text-bsr-muted">No recent searches recorded yet.</p>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {data.searchHistory.map((h) => {
                      const label = [h.query, h.category, h.location].filter(Boolean).join(" • ");
                      const qs = new URLSearchParams();
                      if (h.query) qs.set("q", h.query);
                      if (h.category) qs.set("category", h.category);
                      if (h.location) qs.set("location", h.location);
                      return (
                        <Link
                          key={h.id}
                          href={`/properties?${qs.toString()}`}
                          className="rounded-full border border-slate-200 bg-bsr-bg px-3.5 py-1.5 text-xs font-semibold text-bsr-dark hover:border-bsr-green hover:text-bsr-green"
                        >
                          {label || "Property Search"}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === "support" && (
              <div className="rounded-2xl border border-emerald-200 bg-bsr-green-soft p-6">
                <h2 className="text-xl font-bold text-bsr-green">Help &amp; Support</h2>
                <p className="mt-2 text-sm text-bsr-dark">
                  Need assistance with a property shortlist, site visit rescheduling, or documentation?
                  Our team is ready to help.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/contact" className="btn-bsr-green">
                    Contact Support Desk
                  </Link>
                  <Link href="/enquiry" className="btn-bsr-red">
                    Submit Enquiry
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomerAccountPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-bsr-muted">Loading...</div>}>
      <AccountDashboardInner />
    </Suspense>
  );
}
