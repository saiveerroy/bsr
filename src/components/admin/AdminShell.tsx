"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  ExternalLink,
  FileEdit,
  FolderKanban,
  Globe,
  HardHat,
  Image as ImageIcon,
  Images,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Search,
  Settings,
  ShieldCheck,
  Tags,
  Users,
  X,
} from "lucide-react";
import { BsrLogo } from "@/components/BsrLogo";
import type { AuthenticatedAdmin } from "@/lib/auth";
import { cn } from "@/lib/format";

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
};

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, permission: "dashboard.view" },
  { label: "Property Management", href: "/admin/properties", icon: Building2, permission: "properties.view" },
  { label: "Categories", href: "/admin/categories", icon: Tags, permission: "categories.manage" },
  { label: "Projects", href: "/admin/projects", icon: HardHat, permission: "projects.view" },
  { label: "Enquiries", href: "/admin/enquiries", icon: FileEdit, permission: "enquiries.view" },
  { label: "Site Visits", href: "/admin/site-visits", icon: CalendarCheck, permission: "visits.view" },
  { label: "Customers", href: "/admin/customers", icon: Users, permission: "customers.view" },
  { label: "Services", href: "/admin/services", icon: Layers, permission: "services.manage" },
  { label: "Banner Management", href: "/admin/banners", icon: ImageIcon, permission: "banners.manage" },
  { label: "Gallery", href: "/admin/gallery", icon: Images, permission: "gallery.manage" },
  { label: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote, permission: "testimonials.manage" },
  { label: "Notifications", href: "/admin/notifications", icon: Bell, permission: "notifications.manage" },
  { label: "Reports", href: "/admin/reports", icon: BarChart3, permission: "reports.view" },
  { label: "Website Content", href: "/admin/content", icon: FolderKanban, permission: "content.manage" },
  { label: "SEO Management", href: "/admin/seo", icon: Search, permission: "seo.manage" },
  { label: "Settings", href: "/admin/settings", icon: Settings, permission: "settings.manage" },
  { label: "Admin Users", href: "/admin/users", icon: ShieldCheck, permission: "users.manage" },
];

export function AdminShell({
  admin,
  unreadNotifications = 0,
  children,
}: {
  admin: AuthenticatedAdmin;
  unreadNotifications?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const allowedNav = ADMIN_NAV.filter(
    (item) =>
      admin.roleCode === "SUPER_ADMIN" ||
      !item.permission ||
      admin.permissions.includes(item.permission)
  );

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#053820] text-emerald-50">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <Link href="/admin" onClick={() => setMobileOpen(false)} className="min-w-0 flex-1 pr-2">
          <BsrLogo variant="dark" size="sm" className="max-w-[180px]" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {allowedNav.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition",
                active
                  ? "bg-[#0D8A4B] text-white shadow-sm"
                  : "text-emerald-100/85 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="mb-2.5 rounded-xl bg-white/5 px-3 py-2">
          <p className="truncate text-xs font-bold text-white">{admin.name}</p>
          <p className="truncate text-[11px] text-bsr-orange">{admin.roleName}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-[#0D8A4B]"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bsr-bg">
      {/* Desktop Sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-72 max-w-[85vw]"
            >
              {SidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Executive Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin sidebar"
              className="rounded-lg border border-slate-200 p-2 text-bsr-dark lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-extrabold text-bsr-green">
                BSR Developers Management Platform
              </p>
              <p className="hidden text-[11px] text-bsr-muted sm:block">
                Signed in as {admin.email} ({admin.roleName})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-bsr-dark hover:border-bsr-green hover:text-bsr-green"
              title="Admin Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-bsr-red px-1 text-[10px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </Link>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-bsr-bg px-3 py-2 text-xs font-bold text-bsr-dark hover:border-bsr-green hover:text-bsr-green"
            >
              <Globe className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Website</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
