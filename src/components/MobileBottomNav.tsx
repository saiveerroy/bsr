"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileEdit, Home, Layers, Phone } from "lucide-react";
import { cn } from "@/lib/format";

const NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Properties", href: "/properties", icon: Layers },
  { label: "Enquire", href: "/enquiry", icon: FileEdit },
  { label: "Contact", href: "/contact", icon: Phone },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/properties") {
      return (
        pathname.startsWith("/properties") ||
        ["/plots", "/flats", "/houses", "/villas", "/farmlands"].includes(pathname)
      );
    }
    return pathname.startsWith(href);
  };

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-white/15 bg-gradient-to-r from-[#04331D] via-bsr-green to-[#04331D] px-2 py-1.5 shadow-[0_-6px_24px_rgba(0,0,0,0.18)] md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 divide-x divide-white/20">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <div key={item.href} className="flex items-center justify-center px-1.5">
              <Link
                href={item.href}
                className={cn(
                  "flex w-full flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition-all",
                  active
                    ? "bg-white text-bsr-green shadow-sm"
                    : "text-white/95 hover:bg-white/10"
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={active ? 2.4 : 2} />
                <span>{item.label}</span>
              </Link>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
