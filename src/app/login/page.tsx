"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import AuthNavbar from "@/components/AuthNavbar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { EyeIcon, EyeSlashIcon, ArrowPathIcon } from "@heroicons/react/24/outline";

export default function LoginForm() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      console.log("🔐 Attempting login for:", email);

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      console.log("📩 Login response:", res.status, data);

      if (!res.ok) {
        console.error("❌ Login failed:", data);
        setError(data.error || "Invalid email or password");
        setLoading(false);
        return;
      }

      // Login สำเร็จ
      console.log("✅ Login successful!");
      console.log("👤 User:", data.data?.user);

      // สำคัญมาก: ต้องบอก react-query ว่าข้อมูล user เปลี่ยนแล้ว
      // เพื่อป้องกันอาการ cache ค้าง (Unauthorized) ตอนเปลี่ยนหน้า
      await queryClient.invalidateQueries({ queryKey: ["auth", "user"] });

      console.log("🔄 Redirecting to dashboard...");

      // Redirect ทันทีหลังจาก invalidate
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error("Login error:", err);
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="auth-page-bg min-h-screen flex flex-col items-center justify-center px-4 py-16 sm:px-6 sm:py-20 relative overflow-y-auto">
      {/* Unified Auth Navbar */}
      <AuthNavbar backHref="/" backLabel={t.common.home} />

      <div className="glass-panel-dark max-w-sm w-full mx-auto p-6 sm:p-8 rounded-lg relative z-10 animate-in fade-in duration-500">
        <div className="relative z-10">
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl font-bold text-white mb-1 tracking-tight">
              {t.auth.welcome_back}
            </h1>
            <p className="text-white/40 text-sm">
              {t.auth.sign_in_subtitle}
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-md bg-red-500/10 border border-red-500/20 flex items-center gap-3">
              <span className="text-red-400 text-sm flex-shrink-0">⚠</span>
              <span className="text-red-300 text-sm">
                {error}
              </span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {/* Email Field */}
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

            {/* Password Field */}
            <div className="flex flex-col gap-1.5">
              <label className="label-dark px-0.5 !mb-0">{t.auth.password}</label>
              <div className="relative group">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full input-dark pr-11"
                  placeholder="••••••••"
                  required
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-white/40 hover:text-white/80 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="w-4 h-4" />
                  ) : (
                    <EyeIcon className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Forgot password */}
              <div className="flex justify-end pt-1">
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline transition-colors py-1"
                >
                  {t.auth.forgot_password}
                </Link>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary-green w-full"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <ArrowPathIcon className="animate-spin h-4 w-4 text-white" />
                    {t.auth.signing_in}
                  </span>
                ) : (
                  t.auth.sign_in
                )}
              </button>
            </div>
          </form>

          {/* Register Link */}
          <div className="mt-6 pt-5 border-t border-white/8 text-center">
            <p className="text-white/40 text-xs sm:text-sm">
              {t.auth.dont_have_account}{" "}
              <Link
                href="/register"
                className="text-[#10b981] font-semibold hover:text-white transition-colors ml-1"
              >
                {t.auth.register_here}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
