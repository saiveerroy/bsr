"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Building2,
  CalendarCheck,
  CheckCircle2,
  FileEdit,
  HardHat,
  Plus,
  TrendingUp,
  Users,
  BarChart3,
} from "lucide-react";
import { motion } from "framer-motion";
import { AnimatedCounter } from "@/components/MotionPrimitives";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDateTime, humanizeEnum, statusBadgeStyle } from "@/lib/format";

type DashboardResponse = {
  stats: {
    totalProperties: number;
    activeProperties: number;
    soldProperties: number;
    totalProjects: number;
    ongoingProjects: number;
    completedProjects: number;
    totalEnquiries: number;
    todaysEnquiries: number;
    pendingSiteVisits: number;
    confirmedSiteVisits: number;
    totalCustomers: number;
  };
  enquiryTrend: Array<{ date: string; enquiries: number }>;
  categoryDistribution: Array<{ name: string; count: number; color: string }>;
  recentEnquiries: Array<{
    id: string;
    trackingId: string;
    fullName: string;
    mobile: string;
    propertyName: string | null;
    status: string;
    createdAt: string;
  }>;
  recentSiteVisits: Array<{
    id: string;
    bookingCode: string;
    customerName: string;
    propertyName: string | null;
    preferredDate: string;
    preferredTime: string;
    status: string;
  }>;
  recentActivities: Array<{
    id: string;
    adminEmail: string | null;
    action: string;
    entityType: string;
    createdAt: string;
  }>;
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then((json) => setData(json))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="skeleton-shimmer h-7 w-56 rounded-lg" />
            <div className="skeleton-shimmer h-3.5 w-80 rounded" />
          </div>
          <div className="flex gap-2">
            <div className="skeleton-shimmer h-9 w-28 rounded-xl" />
            <div className="skeleton-shimmer h-9 w-28 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 11 }).map((_, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="skeleton-shimmer h-9 w-9 rounded-xl" />
              <div className="skeleton-shimmer mt-3 h-7 w-14 rounded" />
              <div className="skeleton-shimmer mt-1.5 h-3 w-24 rounded" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="skeleton-shimmer h-72 rounded-2xl lg:col-span-7" />
          <div className="skeleton-shimmer h-72 rounded-2xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  const s = data.stats;
  const kpiCards = [
    { label: "Total Properties", value: s.totalProperties, icon: Building2, tone: "bg-bsr-green text-white" },
    { label: "Active Properties", value: s.activeProperties, icon: CheckCircle2, tone: "bg-emerald-600 text-white" },
    { label: "Sold Properties", value: s.soldProperties, icon: TrendingUp, tone: "bg-bsr-red text-white" },
    { label: "Total Projects", value: s.totalProjects, icon: HardHat, tone: "bg-slate-800 text-white" },
    { label: "Ongoing Projects", value: s.ongoingProjects, icon: HardHat, tone: "bg-bsr-orange text-white" },
    { label: "Completed Projects", value: s.completedProjects, icon: CheckCircle2, tone: "bg-teal-700 text-white" },
    { label: "Total Enquiries", value: s.totalEnquiries, icon: FileEdit, tone: "bg-blue-700 text-white" },
    { label: "Today's Enquiries", value: s.todaysEnquiries, icon: FileEdit, tone: "bg-indigo-600 text-white" },
    { label: "Pending Site Visits", value: s.pendingSiteVisits, icon: CalendarCheck, tone: "bg-amber-600 text-white" },
    { label: "Confirmed Visits", value: s.confirmedSiteVisits, icon: CalendarCheck, tone: "bg-emerald-700 text-white" },
    { label: "Total Customers", value: s.totalCustomers, icon: Users, tone: "bg-purple-700 text-white" },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-bsr-green">Executive Dashboard</h1>
          <p className="text-xs text-bsr-muted">
            Live real-time metrics computed directly from your PostgreSQL database.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/properties/new" className="btn-bsr-red py-2 text-xs">
            <Plus className="h-4 w-4" /> Add Property
          </Link>
          <Link href="/admin/enquiries" className="btn-bsr-green py-2 text-xs">
            Manage Leads
          </Link>
          <Link href="/admin/reports" className="btn-bsr-outline py-2 text-xs">
            <BarChart3 className="h-4 w-4" /> Export Reports
          </Link>
        </div>
      </div>

      {/* 11 Live KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.36,
                delay: idx * 0.03,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-bsr-dark">
                <AnimatedCounter value={card.value} />
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-bsr-muted">{card.label}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <h2 className="text-base font-bold text-bsr-green">Enquiry Trend (Last 14 Days)</h2>
          <p className="text-xs text-bsr-muted">Daily incoming property leads</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.enquiryTrend}>
                <defs>
                  <linearGradient id="bsrEnqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#064B2B" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#064B2B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="enquiries"
                  stroke="#064B2B"
                  strokeWidth={2.5}
                  fill="url(#bsrEnqGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <h2 className="text-base font-bold text-bsr-green">Category-wise Properties</h2>
          <p className="text-xs text-bsr-muted">Active listings across all 5 categories</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {data.categoryDistribution.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color || "#C90000"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Enquiries, Recent Site Visits & Recent Activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-bsr-green">Recent Enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs font-bold text-bsr-red hover:underline">
              View All
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.recentEnquiries.length === 0 ? (
              <p className="text-xs text-bsr-muted">No enquiries yet.</p>
            ) : (
              data.recentEnquiries.map((e) => (
                <div key={e.id} className="rounded-xl border border-slate-100 bg-bsr-bg p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-bsr-dark">{e.fullName}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeStyle(
                        e.status
                      )}`}
                    >
                      {humanizeEnum(e.status)}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-bsr-muted">
                    {e.propertyName || "General Enquiry"} • {e.mobile}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-bsr-green">Recent Site Visits</h2>
            <Link href="/admin/site-visits" className="text-xs font-bold text-bsr-red hover:underline">
              View All
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.recentSiteVisits.length === 0 ? (
              <p className="text-xs text-bsr-muted">No site visits booked yet.</p>
            ) : (
              data.recentSiteVisits.map((v) => (
                <div key={v.id} className="rounded-xl border border-slate-100 bg-bsr-bg p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-bsr-dark">{v.customerName}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeStyle(
                        v.status
                      )}`}
                    >
                      {humanizeEnum(v.status)}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-bsr-muted">
                    {v.propertyName || "General Visit"} • {v.preferredTime}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-base font-bold text-bsr-green">
              <Activity className="h-4 w-4" /> Recent Activities
            </h2>
            <Link href="/admin/users" className="text-xs font-bold text-bsr-red hover:underline">
              Audit Log
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.recentActivities.length === 0 ? (
              <p className="text-xs text-bsr-muted">No administrative audit entries yet.</p>
            ) : (
              data.recentActivities.map((a) => (
                <div key={a.id} className="rounded-xl border border-slate-100 bg-bsr-bg p-3">
                  <p className="text-xs font-bold text-bsr-dark">
                    {humanizeEnum(a.action)} ({a.entityType})
                  </p>
                  <p className="mt-0.5 text-[11px] text-bsr-muted">
                    {a.adminEmail || "System"} • {formatDateTime(a.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
