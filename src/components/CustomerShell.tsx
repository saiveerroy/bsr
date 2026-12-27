"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  ChevronDown,
  Menu,
  Search,
  UserCircle2,
  X,
  PhoneCall,
  CalendarCheck,
  MessageCircle,
} from "lucide-react";
import { SideDrawer } from "@/components/SideDrawer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Footer } from "@/components/Footer";
import type { SiteSettingsData } from "@/lib/site-data";
import { buildTelUrl, buildWhatsAppUrl, cn } from "@/lib/format";

const DESKTOP_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  {
    label: "Properties",
    href: "/properties",
    children: [
      { label: "All Properties", href: "/properties" },
      { label: "Plots", href: "/plots" },
      { label: "Flats", href: "/flats" },
      { label: "Houses", href: "/houses" },
      { label: "Villas", href: "/villas" },
      { label: "Farmlands", href: "/farmlands" },
    ],
  },
  { label: "Our Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact Us", href: "/contact" },
];

type CustomerShellProps = {
  settings: SiteSettingsData;
  customer?: { id: string; name: string; email: string | null } | null;
  unreadNotifications?: number;
  children: React.ReactNode;
};

export function CustomerShell({
  settings,
  customer,
  unreadNotifications = 0,
  children,
}: CustomerShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setSearchOpen(false);
    router.push(trimmed ? `/properties?q=${encodeURIComponent(trimmed)}` : "/properties");
  };

  return (
    <div className="flex min-h-screen flex-col bg-bsr-bg">
      {/* Desktop Upper Panoramic Banner (lg+) */}
      <div className="no-print hidden w-full bg-[#002875] lg:block">
        <Link href="/" aria-label="BSR Developers Home" className="block w-full">
          <Image
            src="/images/bsr-header-banner-wide.jpg"
            alt="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
            width={1600}
            height={154}
            priority
            className="block h-auto max-h-[144px] w-full object-cover object-center"
          />
        </Link>
      </div>

      {/* Desktop Header Information Strip (lg+) */}
      <div className="no-print hidden border-b border-emerald-950/30 bg-gradient-to-r from-[#04331D] via-[#064B2B] to-[#085431] text-white/95 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-semibold tracking-wide text-[#FEF6E4]">
              {settings.categoriesSubtitle}
            </span>
            <span className="text-white/40">|</span>
            <span className="text-emerald-100/95">{settings.businessLocation}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={buildTelUrl(settings.phonePrimary)}
              className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap transition-colors hover:text-[#F7C948]"
            >
              <PhoneCall className="h-3.5 w-3.5 shrink-0 text-[#F7C948]" />
              {settings.phonePrimary}
            </a>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                "Hello BSR Developers, I would like information about your properties."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-semibold whitespace-nowrap text-[#FEF6E4] transition-colors hover:bg-[#F7C948] hover:text-[#04331D]"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#4ADE80]" />
              WhatsApp
            </a>
            <Link
              href="/site-visit"
              className="group inline-flex items-center gap-1.5 rounded-full border border-[#F7C948]/35 bg-white/10 px-3 py-0.5 font-semibold whitespace-nowrap text-white transition-all hover:bg-[#F7C948] hover:text-[#04331D]"
            >
              <CalendarCheck className="h-3.5 w-3.5 text-[#F7C948] group-hover:text-[#04331D]" />
              Book Site Visit
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header (Unified Royal-Blue on Mobile/Tablet + White Navbar on Desktop) */}
      <header
        className={cn(
          "no-print sticky top-0 z-40 transition-all duration-300",
          scrolled
            ? "lg:border-b lg:border-slate-200/90 lg:bg-white/95 lg:shadow-md lg:backdrop-blur-md"
            : "lg:border-b lg:border-slate-200/70 lg:bg-white lg:shadow-sm"
        )}
      >
        {/* Mobile & Tablet Unified Royal-Blue Header (< lg) */}
        <div className="relative overflow-hidden bg-[#022C7E] shadow-md lg:hidden">
          <Link href="/" aria-label="BSR Developers Home" className="block w-full">
            <Image
              src="/images/bsr-mobile-header.jpg"
              alt="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
              width={738}
              height={148}
              priority
              className="block h-auto w-full"
            />
          </Link>

          {/* Interactive White Icon Row Inside Royal-Blue Header */}
          <div className="relative z-10 flex items-center justify-between px-3.5 pb-3.5 pt-1 sm:px-6">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-200 hover:bg-white/15 active:scale-95"
            >
              <Menu className="h-6 w-6" strokeWidth={2.4} />
            </button>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Search properties"
                className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-200 hover:bg-white/15 active:scale-95"
              >
                <Search className="h-5 w-5" strokeWidth={2.2} />
              </button>

              <Link
                href={customer ? "/account?tab=notifications" : "/login"}
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-200 hover:bg-white/15 active:scale-95"
              >
                <Bell className="h-5 w-5" strokeWidth={2.1} />
                <span
                  className={cn(
                    "absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-bsr-red ring-2 ring-[#022C7E]",
                    unreadNotifications === 0 && !customer ? "opacity-90" : ""
                  )}
                />
              </Link>

              <Link
                href={customer ? "/account" : "/login"}
                aria-label={customer ? "My Account" : "Customer Login"}
                title={customer ? customer.name : "Customer Account"}
                className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-200 hover:bg-white/15 active:scale-95"
              >
                <UserCircle2 className="h-6 w-6" strokeWidth={2} />
              </Link>
            </div>
          </div>

          {/* Decorative Sweeping Gold & Royal-Blue Bottom Wave */}
          <svg
            viewBox="0 0 738 26"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3.5 w-full"
            aria-hidden="true"
          >
            <path
              d="M0,16 Q110,2 250,18 T738,10 L738,26 L0,26 Z"
              fill="#F5C242"
              opacity="0.92"
            />
            <path
              d="M0,20 Q125,8 270,22 T738,15 L738,26 L0,26 Z"
              fill="#0044B5"
            />
          </svg>
        </div>

        {/* Desktop White Navigation Row (lg+) */}
        <div className="mx-auto hidden h-[60px] max-w-7xl items-center justify-center gap-6 px-6 lg:flex">
          <nav className="flex items-center gap-2 xl:gap-3" aria-label="Primary Navigation">
            {DESKTOP_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              if (item.children) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setDropdownOpen(true)}
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm transition-all duration-200",
                        active
                          ? "bg-[#11502B] font-semibold text-white shadow-sm"
                          : "font-medium text-[#1E2421] hover:bg-bsr-green-soft/70 hover:text-bsr-green"
                      )}
                    >
                      {item.label}
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-200",
                          dropdownOpen && "rotate-180"
                        )}
                      />
                    </Link>

                    <AnimatePresence>
                      {dropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute left-0 top-full w-48 pt-1.5"
                        >
                          <div className="overflow-hidden rounded-xl border border-slate-100 bg-white py-1.5 shadow-xl">
                            {item.children.map((sub) => (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setDropdownOpen(false)}
                                className="block px-4 py-2 text-sm font-medium text-bsr-dark transition-colors hover:bg-bsr-green-soft/70 hover:text-bsr-green"
                              >
                                {sub.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm transition-all duration-200",
                    active
                      ? "bg-[#11502B] px-4 font-semibold text-white shadow-sm"
                      : "font-medium text-[#1E2421] hover:bg-bsr-green-soft/70 hover:text-bsr-green"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="flex items-center gap-2">
            <span className="mr-1 h-5 w-px bg-slate-300" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search properties"
              className="flex h-10 w-10 items-center justify-center rounded-full text-bsr-dark transition-all duration-200 hover:scale-105 hover:bg-bsr-green-soft hover:text-bsr-green active:scale-95"
            >
              <Search className="h-5 w-5" strokeWidth={2.2} />
            </button>

            <Link
              href={customer ? "/account?tab=notifications" : "/login"}
              aria-label="Notifications"
              className="group relative flex h-10 w-10 items-center justify-center rounded-full text-bsr-dark transition-all duration-200 hover:scale-105 hover:bg-bsr-green-soft hover:text-bsr-green active:scale-95"
            >
              <Bell className="h-5 w-5 transition-transform duration-200 group-hover:rotate-12" strokeWidth={2} />
              <span
                className={cn(
                  "absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-bsr-red ring-2 ring-white",
                  unreadNotifications === 0 && !customer ? "opacity-80" : ""
                )}
              />
            </Link>

            <Link
              href={customer ? "/account" : "/login"}
              aria-label={customer ? "My Account" : "Customer Login"}
              title={customer ? customer.name : "Customer Account"}
              className="flex h-10 items-center gap-1.5 rounded-full px-2 text-bsr-dark transition-all duration-200 hover:scale-105 hover:bg-bsr-green-soft hover:text-bsr-green active:scale-95"
            >
              <UserCircle2 className="h-6 w-6" strokeWidth={2} />
              {customer ? (
                <span className="hidden max-w-[96px] truncate text-xs font-semibold text-bsr-dark xl:inline">
                  {customer.name.split(" ")[0]}
                </span>
              ) : null}
            </Link>

            <Link
              href="/enquiry"
              className="ml-1 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#11502B] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0B3D20] hover:shadow-md active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4 text-white" />
              Enquire Now
            </Link>
          </div>
        </div>

        {/* Animated Expandable Quick Search Strip */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-slate-100 bg-bsr-bg"
            >
              <form
                onSubmit={handleQuickSearch}
                className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search properties in Rajahmundry by name, category, or location..."
                    autoFocus
                    className="input-bsr pl-10"
                  />
                </div>
                <button type="submit" className="btn-bsr-red px-5 py-2.5">
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Sliding Side Drawer */}
      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        phonePrimary={settings.phonePrimary}
      />

      {/* Page Body with safe bottom clearance for Mobile Fixed Bottom Nav */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Footer */}
      <Footer settings={settings} />

      {/* Mobile Fixed Bottom Nav */}
      <MobileBottomNav />
    </div>
  );
}
