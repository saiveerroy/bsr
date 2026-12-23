"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck, Loader2, Send } from "lucide-react";
import { formatDateTime } from "@/lib/format";

type NotifItem = {
  id: string;
  recipientType: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
};

export default function AdminNotificationsPage() {
  const [items, setItems] = useState<NotifItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/notifications")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const broadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientType: "ALL_CUSTOMERS",
          title,
          message,
          type: "ANNOUNCEMENT",
        }),
      });
      if (res.ok) {
        setTitle("");
        setMessage("");
        load();
      }
    } finally {
      setSending(false);
    }
  };

  const markAllRead = async () => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllAdminRead: true }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-bsr-green">Notifications</h1>
          <p className="text-xs text-bsr-muted">
            Monitor incoming admin lead alerts and send announcements to customer accounts.
          </p>
        </div>
        <button type="button" onClick={markAllRead} className="btn-bsr-outline text-xs">
          <CheckCheck className="h-4 w-4" /> Mark Admin Alerts Read
        </button>
      </div>

      <form
        onSubmit={broadcast}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="text-sm font-bold text-bsr-green">
          Broadcast Announcement to All Registered Customers
        </h2>
        <input
          required
          placeholder="Announcement Title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input-bsr"
        />
        <textarea
          rows={2}
          required
          placeholder="Announcement message *"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="input-bsr"
        />
        <button type="submit" disabled={sending} className="btn-bsr-red text-xs">
          <Send className="h-4 w-4" /> {sending ? "Sending..." : "Send Notification"}
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-bold text-bsr-dark">Notification Stream</h2>
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-bsr-green" />
          </div>
        ) : items.length === 0 ? (
          <p className="text-xs text-bsr-muted">No notifications yet.</p>
        ) : (
          <div className="space-y-2.5">
            {items.map((n) => (
              <div
                key={n.id}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                  n.isRead ? "border-slate-100 bg-bsr-bg" : "border-emerald-200 bg-bsr-green-soft/50"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-bsr-green" />
                  <div>
                    <p className="font-bold text-bsr-dark">
                      {n.title}{" "}
                      <span className="ml-1 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-bsr-muted">
                        {n.recipientType}
                      </span>
                    </p>
                    <p className="mt-0.5 text-bsr-muted">{n.message}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {formatDateTime(n.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
