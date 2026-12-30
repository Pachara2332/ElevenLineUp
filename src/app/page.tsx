"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import LandingNavbar from "@/components/LandingNavbar";
import Typewriter3DTitle from "@/components/Typewriter3DTitle";

export default function Home() {
  const { t, language } = useLanguage();

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-slate-950 flex flex-col items-center justify-center text-center">
      {/* Subtle Stadium Backdrop */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-35"
        style={{ backgroundImage: 'url("/images/stadium-hero.png")' }}
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-slate-950/75 via-slate-950/60 to-slate-950" />

      <LandingNavbar />

      <div className="relative z-20 max-w-3xl px-4 sm:px-6 md:px-8 py-12 flex flex-col items-center">
        <Typewriter3DTitle className="mb-4 sm:mb-6" />

        <div className="mb-8 sm:mb-10 max-w-xl px-2">
          <p
            key={`subtitle-${language}`}
            className="text-sm sm:text-base md:text-lg text-slate-300 font-normal leading-relaxed"
          >
            {t.landing.subtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center w-full max-w-xs sm:max-w-none justify-center">
          <Link
            href="/login"
            className="btn-primary-green w-full sm:w-auto min-w-[180px]"
          >
            {t.landing.start_building}
          </Link>

          <Link
            href="/register"
            className="btn-glass w-full sm:w-auto min-w-[180px]"
          >
            {t.landing.create_account}
          </Link>
        </div>
      </div>
    </main>
  );
}
