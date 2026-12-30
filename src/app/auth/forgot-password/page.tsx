"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import AuthNavbar from "@/components/AuthNavbar";
import { ArrowPathIcon, CheckCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
      } else {
        setMessage(
          data.message || "If an account exists, a reset link has been sent.",
        );
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page-bg min-h-screen flex flex-col items-center justify-center px-4 py-16 sm:px-6 sm:py-20 relative overflow-y-auto">
      {/* Unified Auth Navbar */}
      <AuthNavbar backHref="/login" backLabel={t.auth.back_to_login} />

      <div className="glass-panel-dark max-w-sm w-full mx-auto p-6 sm:p-8 rounded-lg relative z-10 animate-in fade-in duration-500">
        <div className="relative z-10">
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl font-bold text-white mb-1 tracking-tight">
              {t.auth.forgot_password}
            </h1>
            <p className="text-white/40 text-sm">
              {t.auth.forgot_password_subtitle}
            </p>
          </div>

          {message && (
            <div className="mb-5 p-3 rounded-md bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2.5">
              <CheckCircleIcon className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-emerald-300 text-xs font-medium">
                {message}
              </span>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3 rounded-md bg-rose-500/10 border border-rose-500/25 flex items-center gap-2.5">
              <ExclamationTriangleIcon className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="text-rose-300 text-xs font-medium">
                {error}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="label-dark px-0.5 !mb-0">{t.auth.email}</label>
              <div className="relative group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full input-dark"
                  placeholder="name@example.com"
                  required
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary-green w-full"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <ArrowPathIcon className="animate-spin h-4 w-4 text-white" />
                    {t.common.loading}
                  </span>
                ) : (
                  t.auth.send_reset_link
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
