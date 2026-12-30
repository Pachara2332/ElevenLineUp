"use client";

import Link from "next/link";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

interface AuthNavbarProps {
  backHref?: string;
  backLabel?: string;
}

export default function AuthNavbar({
  backHref = "/",
  backLabel,
}: AuthNavbarProps) {
  const { t } = useLanguage();

  return (
    <div className="absolute top-0 left-0 right-0 z-50 px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between pointer-events-none">
      <Link
        href={backHref}
        className="auth-back-btn pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-md text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        <ChevronLeftIcon className="w-4 h-4 text-emerald-400" />
        <span>{backLabel || t.common.home}</span>
      </Link>
      <div className="pointer-events-auto">
        <LanguageSwitcher />
      </div>
    </div>
  );
}
