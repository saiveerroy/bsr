"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Castle,
  ChevronRight,
  FileEdit,
  HardHat,
  Headphones,
  Home,
  Images,
  Layers,
  MapPinned,
  Phone,
  Sprout,
  Users,
  X,
} from "lucide-react";
import { BsrLogo } from "@/components/BsrLogo";
import { cn } from "@/lib/format";

const PRIMARY_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Properties", href: "/properties", icon: Building2 },
  { label: "Plots", href: "/plots", icon: MapPinned },
  { label: "Flats", href: "/flats", icon: Building2 },
  { label: "Houses", href: "/houses", icon: Home },
  { label: "Villas", href: "/villas", icon: Castle },
  { label: "Farmlands", href: "/farmlands", icon: Sprout },
];

const SECONDARY_ITEMS = [
  { label: "About Us", href: "/about", icon: Users },
  { label: "Our Projects", href: "/projects", icon: HardHat },
  { label: "Services", href: "/services", icon: Layers },
  { label: "Gallery", href: "/gallery", icon: Images },
  { label: "Enquiry", href: "/enquiry", icon: FileEdit },
  { label: "Contact Us", href: "/contact", icon: Phone },
];

type SideDrawerProps = {
  open: boolean;
  onClose: () => void;
  phonePrimary?: string;
};

export function SideDrawer({ open, onClose, phonePrimary = "9581789666" }: SideDrawerProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" aria-modal="true" role="dialog" aria-label="BSR Developers Navigation Menu">
          {/* Dimmed Backdrop Fade */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={onClose}
          />

          {/* Sliding Drawer Panel (Matching Reference 2 Side Drawer Screenshot) */}
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-[84%] max-w-[330px] flex-col overflow-hidden rounded-r-3xl bg-white shadow-2xl"
          >
            {/* Dark-Green Branded Header with Curved Wave Bottom */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#04361F] via-[#064B2B] to-[#0B663B] px-5 pb-9 pt-5 text-white">
              <div
                className="pointer-events-none absolute -right-4 bottom-3 h-28 w-28 opacity-15"
                aria-hidden="true"
              >
                <Building2 className="h-full w-full text-emerald-200" strokeWidth={1.1} />
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-200 hover:rotate-90 hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="mt-1 flex flex-col items-center text-center">
                <BsrLogo variant="dark" size="sm" />
                <p className="mt-2.5 text-[11px] font-semibold tracking-wider text-emerald-100/95">
                  VENTURES | FARMLANDS | CONSTRUCTIONS
                </p>
                <p className="mt-0.5 font-display text-xs italic text-white/90">
                  &ldquo;Keys to Your Dream Home&rdquo;
                </p>
              </div>

              <svg
                viewBox="0 0 340 34"
                preserveAspectRatio="none"
                className="absolute bottom-0 left-0 h-7 w-full"
                aria-hidden="true"
              >
                <path
                  d="M0,10 C90,34 230,36 340,8 L340,34 L0,34 Z"
                  fill="#6BA539"
                  opacity="0.85"
                />
                <path
                  d="M0,16 C95,36 235,36 340,14 L340,34 L0,34 Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>

            {/* Staggered Scrollable Navigation Rows */}
            <nav className="flex-1 overflow-y-auto px-3.5 py-2">
              <ul className="divide-y divide-slate-100">
                {PRIMARY_ITEMS.map((item, idx) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 + idx * 0.025, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="py-1"
                    >
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-all duration-200",
                          active
                            ? "bg-gradient-to-r from-[#064B2B] to-[#1A7A42] text-white shadow-sm"
                            : "text-bsr-dark hover:bg-bsr-green-soft/60 hover:text-bsr-green"
                        )}
                      >
                        <span className="flex items-center gap-3.5">
                          <Icon
                            className={cn(
                              "h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110",
                              active ? "text-white" : "text-bsr-green"
                            )}
                          />
                          {item.label}
                        </span>
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5",
                            active ? "text-white" : "text-slate-400"
                          )}
                        />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>

              <div className="my-2 border-t-2 border-slate-100" />

              <ul className="divide-y divide-slate-100">
                {SECONDARY_ITEMS.map((item, idx) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.24 + idx * 0.025, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="py-1"
                    >
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-all duration-200",
                          active
                            ? "bg-gradient-to-r from-[#064B2B] to-[#1A7A42] text-white shadow-sm"
                            : "text-bsr-dark hover:bg-bsr-green-soft/60 hover:text-bsr-green"
                        )}
                      >
                        <span className="flex items-center gap-3.5">
                          <Icon
                            className={cn(
                              "h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110",
                              active ? "text-white" : "text-bsr-green"
                            )}
                          />
                          {item.label}
                        </span>
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5",
                            active ? "text-white" : "text-slate-400"
                          )}
                        />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            {/* Bottom Light-Green Need Assistance Card */}
            <div className="border-t border-slate-100 p-3.5">
              <Link
                href="/contact"
                onClick={onClose}
                className="group flex items-center justify-between rounded-2xl bg-bsr-green-soft px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#dcefd9] hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-bsr-green shadow-sm transition-transform duration-200 group-hover:scale-105">
                    <Headphones className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-bsr-green">Need Assistance?</p>
                    <p className="text-xs text-slate-600">Call {phonePrimary}</p>
                  </div>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bsr-green text-white transition-transform duration-200 group-hover:translate-x-1">
                  <ChevronRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
