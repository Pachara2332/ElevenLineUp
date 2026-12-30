"use client";

import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { EyeIcon, EyeSlashIcon, ArrowPathIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { register, isLoading, error } = useAuth();

  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register(name, email, password);
  };

  return (
    <div className="glass-panel-dark max-w-sm w-full mx-auto p-6 sm:p-8 rounded-lg relative z-10 animate-in fade-in duration-500">
      <div className="text-center mb-6 sm:mb-8">
        <h2 className="text-2xl font-bold text-white mb-1 tracking-tight">
          {t.auth.create_account_title}
        </h2>
        <p className="text-white/40 text-sm">
          {t.auth.create_account_subtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {/* Name Field */}
        <div className="flex flex-col gap-1.5">
          <label className="label-dark px-0.5 !mb-0">{t.auth.name}</label>
          <div className="relative group">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full input-dark"
              placeholder="Pep Guardiola"
              required
              disabled={isLoading}
              autoComplete="name"
            />
          </div>
        </div>

        {/* Email Field */}
        <div className="flex flex-col gap-1.5">
          <label className="label-dark px-0.5 !mb-0">{t.auth.email}</label>
          <div className="relative group">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full input-dark"
              placeholder="manager@example.com"
              required
              disabled={isLoading}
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
              minLength={6}
              disabled={isLoading}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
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
        </div>

        {error && (
          <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/25 flex items-center gap-2.5">
            <ExclamationTriangleIcon className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="text-rose-300 text-xs font-medium">
              {error instanceof Error ? error.message : "Registration failed"}
            </span>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary-green w-full"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <ArrowPathIcon className="animate-spin h-4 w-4 text-white" />
                {t.auth.registering}
              </span>
            ) : (
              t.auth.register
            )}
          </button>
        </div>
      </form>

      <div className="mt-6 pt-5 border-t border-white/8 text-center">
        <p className="text-white/40 text-xs sm:text-sm">
          {t.auth.already_have_account}{" "}
          <Link
            href="/login"
            className="text-[#10b981] font-semibold hover:text-white transition-colors ml-1"
          >
            {t.auth.sign_in_here}
          </Link>
        </p>
      </div>
    </div>

  );
}
