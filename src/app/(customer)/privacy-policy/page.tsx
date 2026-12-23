import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy — BSR Developers",
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-card sm:p-10">
        <p className="text-xs font-bold uppercase tracking-wider text-bsr-orange">Legal</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-bsr-green">Privacy Policy</h1>
        <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {settings.legalContent.privacyPolicy}
        </div>
      </div>
    </div>
  );
}
