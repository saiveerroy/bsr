"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { formatDateTime, humanizeEnum } from "@/lib/format";

type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  role: { id: string; code: string; name: string };
};

type RoleRow = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  permissions: Array<{ permission: { code: string; module: string } }>;
};

type AuditRow = {
  id: string;
  adminEmail: string | null;
  action: string;
  entityType: string;
  ipAddress: string | null;
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    roleId: "",
  });

  const load = () => {
    setLoading(true);
    fetch("/api/admin/users")
      .then(async (r) => {
        if (!r.ok) {
          const d = await r.json();
          setError(d.error || "Access restricted to Super Admins.");
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (!d) return;
        setUsers(d.users || []);
        setRoles(d.roles || []);
        setAuditLogs(d.auditLogs || []);
        if (!form.roleId && d.roles?.[0]?.id) {
          setForm((prev) => ({ ...prev, roleId: d.roles[0].id }));
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (res.ok) {
      setNotice("Admin user created.");
      setForm({ ...form, name: "", email: "", phone: "", password: "" });
      load();
    } else {
      alert(d.error || "Could not create user.");
    }
  };

  const toggleActive = async (u: AdminUserRow) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    if (res.ok) load();
    else alert((await res.json()).error || "Failed.");
  };

  const changeRole = async (id: string, roleId: string) => {
    await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roleId }),
    });
    load();
  };

  const remove = async (id: string, email: string) => {
    if (!confirm(`Delete admin account ${email}?`)) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else alert((await res.json()).error || "Delete failed.");
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-bsr-green" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-bsr-green">
          Admin Users, Roles &amp; Audit Logs
        </h1>
        <p className="text-xs text-bsr-muted">
          Manage Super Admin, Sales Executive, and Content Manager accounts with server-side RBAC.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-bsr-green-soft px-4 py-2 text-xs font-bold text-bsr-green">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      {/* Create Admin User */}
      <form
        onSubmit={create}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          required
          placeholder="Full Name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="input-bsr"
        />
        <input
          type="email"
          required
          placeholder="Email *"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="input-bsr"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Password (8+ chars) *"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="input-bsr"
        />
        <select
          value={form.roleId}
          onChange={(e) => setForm({ ...form, roleId: e.target.value })}
          className="input-bsr"
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-bsr-red text-xs">
          <Plus className="h-4 w-4" /> Create Staff
        </button>
      </form>

      {/* Admin Users Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
          <thead className="bg-slate-50 font-bold text-bsr-muted">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last Login</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-bold text-bsr-dark">{u.name}</p>
                  <p className="text-[11px] text-bsr-muted">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.role.id}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(u)}
                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                      u.isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                    }`}
                  >
                    {u.isActive ? "Active" : "Suspended"}
                  </button>
                </td>
                <td className="px-4 py-3 text-bsr-muted">{formatDateTime(u.lastLoginAt)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => remove(u.id, u.email)}
                    className="rounded-lg border border-slate-200 p-1.5 text-bsr-red hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Role Permissions Overview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {roles.map((r) => (
          <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-bsr-green">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="font-bold">{r.name}</h3>
            </div>
            <p className="mt-1 text-xs text-bsr-muted">{r.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.permissions.map((p) => (
                <span
                  key={p.permission.code}
                  className="rounded bg-bsr-bg px-2 py-0.5 text-[10px] font-semibold text-bsr-dark"
                >
                  {p.permission.code}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Audit Logs */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-3">
          <h2 className="text-sm font-bold text-bsr-green">Administrative Audit Trail (Latest 50)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
            <thead className="bg-slate-50 font-bold text-bsr-muted">
              <tr>
                <th className="px-4 py-2.5">Timestamp</th>
                <th className="px-4 py-2.5">Admin</th>
                <th className="px-4 py-2.5">Action</th>
                <th className="px-4 py-2.5">Entity</th>
                <th className="px-4 py-2.5">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 text-bsr-muted">{formatDateTime(log.createdAt)}</td>
                  <td className="px-4 py-2.5 font-semibold text-bsr-dark">{log.adminEmail || "System"}</td>
                  <td className="px-4 py-2.5 font-bold text-bsr-green">{humanizeEnum(log.action)}</td>
                  <td className="px-4 py-2.5">{log.entityType}</td>
                  <td className="px-4 py-2.5 text-bsr-muted">{log.ipAddress || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
