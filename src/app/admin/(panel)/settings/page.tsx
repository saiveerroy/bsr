"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save, ShieldCheck } from "lucide-react";
import type { SiteSettingsData } from "@/lib/site-data";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettingsData | null>(null);
  const [integrations, setIntegrations] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.settings);
        setIntegrations(d.integrations || {});
      });
  }, []);

  const saveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setNotice("");
    try {
      const general = {
        companyName: settings.companyName,
        tagline: settings.tagline,
        categoriesSubtitle: settings.categoriesSubtitle,
        shortDescription: settings.shortDescription,
        phonePrimary: settings.phonePrimary,
        phoneSecondary: settings.phoneSecondary,
        whatsappNumber: settings.whatsappNumber,
        email: settings.email,
        officeAddress: settings.officeAddress,
        businessHours: settings.businessHours,
        googleMapsEmbedUrl: settings.googleMapsEmbedUrl,
        googleMapsLink: settings.googleMapsLink,
      };
      const [r1, r2] = await Promise.all([
        fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: "general", value: general, group: "GENERAL" }),
        }),
        fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: "socialLinks", value: settings.socialLinks, group: "SOCIAL" }),
        }),
      ]);
      if (r1.ok && r2.ok) {
        setNotice("Company contact details and social links saved!");
      } else {
        alert("Failed to save settings (requires Super Admin role).");
      }
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-bsr-green" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">Website &amp; Contact Settings</h1>
        <p className="text-xs text-bsr-muted">
          Configure official BSR Developers phone numbers, WhatsApp, office address, maps, and social links.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2.5 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <form onSubmit={saveAll} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Primary Phone Number</label>
            <input
              value={settings.phonePrimary}
              onChange={(e) => setSettings({ ...settings, phonePrimary: e.target.value })}
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Secondary Phone Number</label>
            <input
              value={settings.phoneSecondary}
              onChange={(e) => setSettings({ ...settings, phoneSecondary: e.target.value })}
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">WhatsApp Number</label>
            <input
              value={settings.whatsappNumber}
              onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Official Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="input-bsr"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Office Address</label>
            <textarea
              rows={2}
              value={settings.officeAddress}
              onChange={(e) => setSettings({ ...settings, officeAddress: e.target.value })}
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Business Hours</label>
            <input
              value={settings.businessHours}
              onChange={(e) => setSettings({ ...settings, businessHours: e.target.value })}
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Google Maps Embed URL</label>
            <input
              value={settings.googleMapsEmbedUrl}
              onChange={(e) => setSettings({ ...settings, googleMapsEmbedUrl: e.target.value })}
              placeholder="https://www.google.com/maps/embed?..."
              className="input-bsr"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
          <h2 className="sm:col-span-2 text-base font-bold text-bsr-green">Social Media Profiles</h2>
          <input
            placeholder="Facebook URL"
            value={settings.socialLinks.facebook}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, facebook: e.target.value },
              })
            }
            className="input-bsr"
          />
          <input
            placeholder="Instagram URL"
            value={settings.socialLinks.instagram}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, instagram: e.target.value },
              })
            }
            className="input-bsr"
          />
          <input
            placeholder="YouTube URL"
            value={settings.socialLinks.youtube}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, youtube: e.target.value },
              })
            }
            className="input-bsr"
          />
          <input
            placeholder="LinkedIn URL"
            value={settings.socialLinks.linkedin}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
              })
            }
            className="input-bsr"
          />
        </div>

        <button type="submit" disabled={saving} className="btn-bsr-red text-xs">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>

      {/* External Services / Environment Configuration Status */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-bold text-bsr-green">
          <ShieldCheck className="h-5 w-5" /> Environment &amp; External Integrations Status
        </h2>
        <p className="mt-1 text-xs text-bsr-muted">
          External services activate automatically when their credentials are supplied in <code>.env</code>.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {[
            { label: "S3 / R2 Cloud Storage", active: integrations.s3Configured, fallback: "Using validated local /public/uploads" },
            { label: "Google Maps JS Key", active: integrations.googleMapsConfigured, fallback: "Using standard Maps Embed" },
            { label: "Google OAuth Sign-In", active: integrations.googleOAuthConfigured, fallback: "Configure GOOGLE_CLIENT_ID in .env" },
            { label: "Mobile OTP SMS Provider", active: integrations.smsOtpConfigured, fallback: "Configure SMS_PROVIDER in .env" },
            { label: "SMTP Transactional Email", active: integrations.smtpConfigured, fallback: "Configure SMTP_HOST in .env" },
          ].map((intg) => (
            <div key={intg.label} className="rounded-xl border border-slate-100 bg-bsr-bg p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-bsr-dark">{intg.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    intg.active ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {intg.active ? "Configured" : "Not Set"}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-bsr-muted">{intg.fallback}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
