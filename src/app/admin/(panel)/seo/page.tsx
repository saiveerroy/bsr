"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import type { SiteSettingsData } from "@/lib/site-data";

export default function AdminSeoPage() {
  const [seo, setSeo] = useState<SiteSettingsData["seo"] | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setSeo(d.settings.seo));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seo) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "seo", value: seo, group: "SEO" }),
      });
      if (res.ok) setNotice("Global SEO & Analytics settings saved.");
    } finally {
      setSaving(false);
    }
  };

  if (!seo) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-bsr-green" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">SEO Management</h1>
        <p className="text-xs text-bsr-muted">
          Configure global page titles, Open Graph metadata, Google Analytics, and Search Console verification.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <form
        onSubmit={save}
        className="max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold">Default Site Title</label>
          <input
            value={seo.defaultTitle}
            onChange={(e) => setSeo({ ...seo, defaultTitle: e.target.value })}
            className="input-bsr"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Default Meta Description</label>
          <textarea
            rows={3}
            value={seo.defaultDescription}
            onChange={(e) => setSeo({ ...seo, defaultDescription: e.target.value })}
            className="input-bsr"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Default Open Graph Image URL</label>
          <input
            value={seo.ogImage}
            onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })}
            className="input-bsr"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Google Analytics Measurement ID (G-XXXXXXXX)
            </label>
            <input
              value={seo.googleAnalyticsId}
              onChange={(e) => setSeo({ ...seo, googleAnalyticsId: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Google Search Console Verification Token
            </label>
            <input
              value={seo.googleSiteVerification}
              onChange={(e) => setSeo({ ...seo, googleSiteVerification: e.target.value })}
              placeholder="Verification content code"
              className="input-bsr"
            />
          </div>
        </div>
        <div className="rounded-xl bg-bsr-bg p-3 text-xs text-bsr-muted">
          Dynamic sitemap is automatically generated at <code>/sitemap.xml</code> and crawler directives at <code>/robots.txt</code>.
        </div>
        <button type="submit" disabled={saving} className="btn-bsr-green text-xs">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save SEO Settings"}
        </button>
      </form>
    </div>
  );
}
