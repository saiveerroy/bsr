"use client";

import Link from "next/link";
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
import { BsrLogo } from "@/components/BsrLogo";
import { SideDrawer } from "@/components/SideDrawer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Footer } from "@/components/Footer";
import type { SiteSettingsData } from "@/lib/site-data";
import { buildTelUrl, buildWhatsAppUrl, cn } from "@/lib/format";

const DESKTOP_LINKS = [
  { label: "Home", href: "/" },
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
  { label: "About Us", href: "/about" },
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
      {/* Top Brand Banner (Above Contact Strip) */}
      <Link
        href="/"
        aria-label="BSR Developers Home"
        className="no-print block w-full"
      >
        <BsrLogo variant="banner" />
      </Link>

      {/* Info & Contact Strip (Directly Beneath Top Banner) */}
      <div className="no-print border-b border-emerald-950/30 bg-gradient-to-r from-[#04331D] via-[#064B2B] to-[#085431] text-white/95">
        {/* Desktop Info Bar */}
        <div className="mx-auto hidden max-w-7xl items-center justify-between px-6 py-2 text-xs lg:flex">
          <div className="flex items-center gap-4">
            <span className="font-semibold tracking-wide text-[#FEF6E4]">
              {settings.categoriesSubtitle}
            </span>
            <span className="text-white/35">|</span>
            <span className="text-emerald-100/90">{settings.businessLocation}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={buildTelUrl(settings.phonePrimary)}
              className="inline-flex items-center gap-1.5 font-semibold transition-colors hover:text-[#F7C948]"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#F7C948]" />
              {settings.phonePrimary}
            </a>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                "Hello BSR Developers, I would like information about your properties."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-emerald-100 transition-colors hover:text-[#F7C948]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#F7C948]" />
              WhatsApp
            </a>
            <Link
              href="/site-visit"
              className="group inline-flex items-center gap-1.5 rounded-full border border-[#F7C948]/35 bg-white/10 px-3 py-0.5 font-semibold text-white transition-all hover:bg-[#F7C948] hover:text-[#04331D]"
            >
              <CalendarCheck className="h-3.5 w-3.5 text-[#F7C948] group-hover:text-[#04331D]" />
              Book Site Visit
            </Link>
          </div>
        </div>

        {/* Mobile / Tablet Compact Info Bar */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-[11px] lg:hidden">
          <span className="truncate font-medium text-emerald-100/95">
            Rajahmundry, AP
          </span>
          <div className="flex shrink-0 items-center gap-3">
            <a
              href={buildTelUrl(settings.phonePrimary)}
              className="inline-flex items-center gap-1 font-semibold transition-colors hover:text-[#F7C948]"
            >
              <PhoneCall className="h-3 w-3 text-[#F7C948]" />
              {settings.phonePrimary}
            </a>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                "Hello BSR Developers, I would like information about your properties."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-emerald-100 transition-colors hover:text-[#F7C948]"
            >
              <MessageCircle className="h-3 w-3 text-[#F7C948]" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={cn(
          "no-print sticky top-0 z-40 border-b transition-all duration-300",
          scrolled
            ? "border-slate-200/90 bg-white/95 shadow-md backdrop-blur-md"
            : "border-slate-200/70 bg-white shadow-sm"
        )}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6 lg:h-[64px]">
          {/* Left: Hamburger (Mobile/Tablet) */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-bsr-green transition-all duration-200 hover:bg-bsr-green-soft active:scale-95"
            >
              <Menu className="h-6 w-6" strokeWidth={2.5} />
            </button>
          </div>

          {/* Center: Mobile Brand Logo */}
          <Link
            href="/"
            className="inline-flex items-center transition-transform duration-200 hover:scale-[1.02] lg:hidden"
            aria-label="BSR Developers Home"
          >
            <BsrLogo size="sm" className="max-w-[152px] sm:max-w-[195px]" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1.5 lg:flex" aria-label="Primary Navigation">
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
                        "inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors duration-200",
                        active
                          ? "bg-bsr-green text-white shadow-sm"
                          : "text-bsr-dark hover:bg-bsr-green-soft/70 hover:text-bsr-green"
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
                    "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-200",
                    active
                      ? "bg-bsr-green text-white shadow-sm"
                      : "text-bsr-dark hover:bg-bsr-green-soft/70 hover:text-bsr-green"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-0.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search properties"
              className="flex h-9 w-9 items-center justify-center rounded-full text-bsr-dark transition-all duration-200 hover:scale-105 hover:bg-bsr-green-soft hover:text-bsr-green active:scale-95 sm:h-10 sm:w-10"
            >
              <Search className="h-5 w-5" strokeWidth={2.2} />
            </button>

            <Link
              href={customer ? "/account?tab=notifications" : "/login"}
              aria-label="Notifications"
              className="group relative flex h-9 w-9 items-center justify-center rounded-full text-bsr-dark transition-all duration-200 hover:scale-105 hover:bg-slate-100 active:scale-95 sm:h-10 sm:w-10"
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
              className="flex h-9 items-center gap-1.5 rounded-full px-1 text-bsr-dark transition-all duration-200 hover:scale-105 hover:bg-bsr-green-soft hover:text-bsr-green active:scale-95 sm:h-10 sm:px-2"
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
              className="btn-bsr-red ml-1 hidden rounded-full px-5 py-2 text-xs lg:inline-flex xl:text-sm"
            >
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
