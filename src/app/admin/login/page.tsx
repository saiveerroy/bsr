"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { BsrLogo } from "@/components/BsrLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed. Verify your credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotMsg("");
    try {
      const res = await fetch("/api/admin/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      setForgotMsg(data.message || data.error || "Request processed.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#042E1B] via-bsr-green to-[#074226] px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="border-b border-slate-100 bg-bsr-bg px-7 py-6 text-center">
          <BsrLogo size="md" className="w-full max-w-[240px]" />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-bsr-green-soft px-3 py-1 text-xs font-bold text-bsr-green">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin &amp; Property Management Portal
          </div>
        </div>

        <div className="p-7 sm:p-8">
          {!forgotOpen ? (
            <>
              <h1 className="text-xl font-extrabold text-bsr-dark">Administrator Sign In</h1>
              <p className="mt-1 text-xs text-bsr-muted">
                Authorized BSR Developers personnel only. Role-based access control is enforced.
              </p>

              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your admin email"
                    autoComplete="username"
                    className="input-bsr"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-bsr-dark">Password</label>
                    <button
                      type="button"
                      onClick={() => setForgotOpen(true)}
                      className="text-xs font-semibold text-bsr-green hover:text-bsr-red"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="input-bsr pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-bsr-dark"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-bsr-red w-full py-3">
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Authenticating...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" /> Sign In to Admin Panel
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-xl font-extrabold text-bsr-dark">Reset Admin Password</h1>
              <p className="mt-1 text-xs text-bsr-muted">
                Enter your registered admin email to initiate a password reset.
              </p>

              {forgotMsg && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-bsr-green-soft p-3 text-xs text-bsr-green">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{forgotMsg}</span>
                </div>
              )}

              <form onSubmit={handleForgot} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-bsr-dark">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter admin email"
                    className="input-bsr"
                  />
                </div>
                <button type="submit" disabled={forgotLoading} className="btn-bsr-green w-full py-3">
                  {forgotLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" /> Request Reset
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setForgotOpen(false);
                    setForgotMsg("");
                  }}
                  className="btn-bsr-outline w-full text-xs"
                >
                  Back to Sign In
                </button>
              </form>
            </>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <Link href="/" className="text-xs font-semibold text-bsr-muted hover:text-bsr-green">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
