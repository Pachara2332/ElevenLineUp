"use client";

import { useAuth } from "@/features/auth/hooks/useAuth";
import clsx from "clsx";
import { useLanguage } from "@/contexts/LanguageContext";

export default function LogoutButton({ className }: { className?: string }) {
  const { logout } = useAuth();
  const { t } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => logout()}
      className={clsx(
        "px-3.5 py-2 min-h-[36px] rounded-md font-semibold text-xs border border-slate-700 bg-slate-900 text-slate-200 hover:bg-rose-600 hover:border-rose-600 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
        className,
      )}
    >
      {t.dashboard.profile.logout}
    </button>
  );
}
