"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import { BsrLogo } from "@/components/BsrLogo";

export default function CustomerRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Network error while creating account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BsrLogo size="md" className="w-full max-w-[240px]" />
          <h1 className="mt-4 text-2xl font-extrabold text-bsr-green">Create Account</h1>
          <p className="mt-1 text-xs text-bsr-muted">
            Save favourite properties, track your enquiries, and manage site visits.
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Enter your full name"
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">Mobile Number</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98XXX XXXXX"
              className="input-bsr"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
              Password (min. 8 characters)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Create a strong password"
              className="input-bsr"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-bsr-green w-full py-3">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Creating Account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" /> Register
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-bsr-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-bsr-red hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
