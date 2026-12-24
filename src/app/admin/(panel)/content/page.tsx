"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Plus, Save, Trash2 } from "lucide-react";
import type { SiteSettingsData, HomepageSectionConfig } from "@/lib/site-data";

export default function AdminContentPage() {
  const [settings, setSettings] = useState<SiteSettingsData | null>(null);
  const [savingKey, setSavingKey] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings));
  }, []);

  const saveBlock = async (key: string, value: unknown, group = "CONTENT") => {
    setSavingKey(key);
    setNotice("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value, group }),
      });
      if (res.ok) {
        setNotice(`Saved "${key}" — live website updated immediately.`);
        setTimeout(() => setNotice(""), 3500);
      } else {
        const d = await res.json();
        alert(d.error || "Save failed.");
      }
    } finally {
      setSavingKey("");
    }
  };

  if (!settings) {
    return (
      <div className="space-y-4">
        <div className="skeleton-shimmer h-10 w-64 rounded-xl" />
        <div className="skeleton-shimmer h-56 w-full rounded-2xl" />
        <div className="skeleton-shimmer h-72 w-full rounded-2xl" />
      </div>
    );
  }

  const moveSection = (index: number, delta: -1 | 1) => {
    const sorted = [...settings.homepageSections].sort((a, b) => a.order - b.order);
    const target = index + delta;
    if (target < 0 || target >= sorted.length) return;
    [sorted[index], sorted[target]] = [sorted[target], sorted[index]];
    const reindexed: HomepageSectionConfig[] = sorted.map((s, i) => ({ ...s, order: i + 1 }));
    setSettings({ ...settings, homepageSections: reindexed });
  };

  const toggleSection = (id: string) => {
    setSettings({
      ...settings,
      homepageSections: settings.homepageSections.map((s) =>
        s.id === id ? { ...s, visible: !s.visible } : s
      ),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">Website Content Manager</h1>
        <p className="text-xs text-bsr-muted">
          Control homepage section visibility &amp; ordering, Core Business Activities, Why Choose Us, About Us, Footer, and Legal pages.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2.5 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      {/* Homepage Section Visibility & Order */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-bsr-green">
              Homepage Section Visibility &amp; Ordering
            </h2>
            <p className="text-xs text-bsr-muted">
              Show, hide, or reorder customer homepage sections.
            </p>
          </div>
          <button
            type="button"
            disabled={savingKey === "homepageSections"}
            onClick={() => saveBlock("homepageSections", settings.homepageSections)}
            className="btn-bsr-green py-2 text-xs"
          >
            <Save className="h-3.5 w-3.5" /> Save Layout
          </button>
        </div>

        <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-100">
          {[...settings.homepageSections]
            .sort((a, b) => a.order - b.order)
            .map((sec, idx, arr) => (
              <div key={sec.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                <label className="flex items-center gap-3 font-semibold text-bsr-dark">
                  <input
                    type="checkbox"
                    checked={sec.visible}
                    onChange={() => toggleSection(sec.id)}
                    className="h-4 w-4 rounded text-bsr-green"
                  />
                  <span>
                    {idx + 1}. {sec.label}
                  </span>
                </label>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="rounded border border-slate-200 p-1 disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === arr.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="rounded border border-slate-200 p-1 disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Core Business Activities Editor */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-bsr-green">
              Our Core Business Activities ({settings.coreActivities.length})
            </h2>
            <p className="text-xs text-bsr-muted">
              Manage Land Development, Residential Layouts, Gated Communities, Group Housing, Apartments, Houses, and Luxury Villas.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  coreActivities: [
                    ...settings.coreActivities,
                    { title: "New Activity", description: "", icon: "Building2", href: "/properties" },
                  ],
                })
              }
              className="btn-bsr-outline py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add Activity
            </button>
            <button
              type="button"
              disabled={savingKey === "coreActivities"}
              onClick={() => saveBlock("coreActivities", settings.coreActivities)}
              className="btn-bsr-green py-2 text-xs"
            >
              <Save className="h-3.5 w-3.5" /> Save Activities
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {settings.coreActivities.map((act, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-slate-100 bg-bsr-bg p-3.5">
              <div className="flex items-center gap-2">
                <input
                  value={act.title}
                  onChange={(e) => {
                    const next = [...settings.coreActivities];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setSettings({ ...settings, coreActivities: next });
                  }}
                  placeholder="Activity Title"
                  className="input-bsr py-1.5 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      coreActivities: settings.coreActivities.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-lg p-1.5 text-bsr-red hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={act.description}
                onChange={(e) => {
                  const next = [...settings.coreActivities];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setSettings({ ...settings, coreActivities: next });
                }}
                placeholder="Description"
                className="input-bsr text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={act.icon}
                  onChange={(e) => {
                    const next = [...settings.coreActivities];
                    next[idx] = { ...next[idx], icon: e.target.value };
                    setSettings({ ...settings, coreActivities: next });
                  }}
                  placeholder="Lucide Icon"
                  className="input-bsr py-1.5 text-xs"
                />
                <input
                  value={act.href}
                  onChange={(e) => {
                    const next = [...settings.coreActivities];
                    next[idx] = { ...next[idx], href: e.target.value };
                    setSettings({ ...settings, coreActivities: next });
                  }}
                  placeholder="Target Link (/plots)"
                  className="input-bsr py-1.5 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Why Choose Us Editor */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-bsr-green">
              Why Choose BSR Developers ({settings.whyChooseUs.length})
            </h2>
            <p className="text-xs text-bsr-muted">
              Edit the trust points displayed on the homepage and About Us page.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  whyChooseUs: [
                    ...settings.whyChooseUs,
                    { title: "New Strength", description: "", icon: "ShieldCheck" },
                  ],
                })
              }
              className="btn-bsr-outline py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add Point
            </button>
            <button
              type="button"
              disabled={savingKey === "whyChooseUs"}
              onClick={() => saveBlock("whyChooseUs", settings.whyChooseUs)}
              className="btn-bsr-green py-2 text-xs"
            >
              <Save className="h-3.5 w-3.5" /> Save Why Choose Us
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {settings.whyChooseUs.map((item, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-slate-100 bg-bsr-bg p-3.5">
              <div className="flex items-center gap-2">
                <input
                  value={item.title}
                  onChange={(e) => {
                    const next = [...settings.whyChooseUs];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setSettings({ ...settings, whyChooseUs: next });
                  }}
                  className="input-bsr py-1.5 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      whyChooseUs: settings.whyChooseUs.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-lg p-1.5 text-bsr-red hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={item.description}
                onChange={(e) => {
                  const next = [...settings.whyChooseUs];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setSettings({ ...settings, whyChooseUs: next });
                }}
                className="input-bsr text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* About Us Corporate Content */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-bsr-green">About Us Page Content</h2>
          <button
            type="button"
            disabled={savingKey === "aboutContent"}
            onClick={() => saveBlock("aboutContent", settings.aboutContent)}
            className="btn-bsr-green py-2 text-xs"
          >
            <Save className="h-3.5 w-3.5" /> Save About Us
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Intro Heading</label>
            <input
              value={settings.aboutContent.introHeading}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  aboutContent: { ...settings.aboutContent, introHeading: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Company Introduction</label>
            <textarea
              rows={3}
              value={settings.aboutContent.introText}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  aboutContent: { ...settings.aboutContent, introText: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Our Story</label>
            <textarea
              rows={3}
              value={settings.aboutContent.storyText}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  aboutContent: { ...settings.aboutContent, storyText: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Our Vision</label>
            <textarea
              rows={3}
              value={settings.aboutContent.vision}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  aboutContent: { ...settings.aboutContent, vision: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Mission Summary</label>
            <textarea
              rows={3}
              value={settings.aboutContent.mission}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  aboutContent: { ...settings.aboutContent, mission: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>

          {/* Mission Bullet Points */}
          <div className="space-y-2 sm:col-span-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold">Mission Bullet Points</label>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    aboutContent: {
                      ...settings.aboutContent,
                      missionPoints: [...settings.aboutContent.missionPoints, ""],
                    },
                  })
                }
                className="text-xs font-bold text-bsr-green hover:underline"
              >
                + Add Mission Point
              </button>
            </div>
            {settings.aboutContent.missionPoints.map((mp, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  value={mp}
                  onChange={(e) => {
                    const next = [...settings.aboutContent.missionPoints];
                    next[idx] = e.target.value;
                    setSettings({
                      ...settings,
                      aboutContent: { ...settings.aboutContent, missionPoints: next },
                    });
                  }}
                  className="input-bsr py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      aboutContent: {
                        ...settings.aboutContent,
                        missionPoints: settings.aboutContent.missionPoints.filter((_, i) => i !== idx),
                      },
                    })
                  }
                  className="rounded-lg border border-slate-200 px-2.5 text-bsr-red hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">
              Transparency / Milestones Note
            </label>
            <textarea
              rows={2}
              value={settings.aboutContent.achievementsNote}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  aboutContent: { ...settings.aboutContent, achievementsNote: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions (FAQ) */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-bsr-green">
              Frequently Asked Questions ({settings.faqs.length})
            </h2>
            <p className="text-xs text-bsr-muted">
              Manage the interactive FAQ accordion shown on the customer homepage (includes FAQPage SEO schema).
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  faqs: [
                    ...settings.faqs,
                    { category: "General", question: "New question?", answer: "" },
                  ],
                })
              }
              className="btn-bsr-outline py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add FAQ
            </button>
            <button
              type="button"
              disabled={savingKey === "faqs"}
              onClick={() => saveBlock("faqs", settings.faqs)}
              className="btn-bsr-green py-2 text-xs"
            >
              <Save className="h-3.5 w-3.5" /> Save FAQs
            </button>
          </div>
        </div>
        <div className="space-y-3">
          {settings.faqs.map((faq, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-slate-100 bg-bsr-bg p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={faq.category || ""}
                  onChange={(e) => {
                    const next = [...settings.faqs];
                    next[idx] = { ...next[idx], category: e.target.value };
                    setSettings({ ...settings, faqs: next });
                  }}
                  placeholder="Category (e.g. Site Visits)"
                  className="input-bsr w-full py-1.5 text-xs sm:w-44"
                />
                <input
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...settings.faqs];
                    next[idx] = { ...next[idx], question: e.target.value };
                    setSettings({ ...settings, faqs: next });
                  }}
                  placeholder="Question"
                  className="input-bsr flex-1 py-1.5 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      faqs: settings.faqs.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-bsr-red hover:bg-red-50"
                  title="Remove FAQ"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) => {
                  const next = [...settings.faqs];
                  next[idx] = { ...next[idx], answer: e.target.value };
                  setSettings({ ...settings, faqs: next });
                }}
                placeholder="Answer"
                className="input-bsr py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Footer & Legal */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-bsr-green">Footer &amp; Legal Pages</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => saveBlock("footerContent", settings.footerContent)}
              className="btn-bsr-outline py-2 text-xs"
            >
              Save Footer
            </button>
            <button
              type="button"
              onClick={() => saveBlock("legalContent", settings.legalContent, "LEGAL")}
              className="btn-bsr-green py-2 text-xs"
            >
              Save Legal Pages
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Footer Description</label>
            <textarea
              rows={2}
              value={settings.footerContent.description}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  footerContent: { ...settings.footerContent, description: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Copyright Text</label>
            <input
              value={settings.footerContent.copyrightText}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  footerContent: { ...settings.footerContent, copyrightText: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Privacy Policy Content</label>
            <textarea
              rows={5}
              value={settings.legalContent.privacyPolicy}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  legalContent: { ...settings.legalContent, privacyPolicy: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Terms &amp; Conditions Content</label>
            <textarea
              rows={5}
              value={settings.legalContent.termsAndConditions}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  legalContent: { ...settings.legalContent, termsAndConditions: e.target.value },
                })
              }
              className="input-bsr"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
