"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import LandingNavbar from "@/components/LandingNavbar";
import Typewriter3DTitle from "@/components/Typewriter3DTitle";

export default function Home() {
  const { t, language } = useLanguage();

  return (
    <main className="landing-hero relative min-h-screen w-full overflow-hidden bg-black flex flex-col items-center justify-center text-center">
      {/* Stadium Background */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-60"
        style={{ backgroundImage: 'url("/images/stadium-hero.png")' }}
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-black/25 to-black/90" />

      <LandingNavbar />

      <div className="relative z-20 max-w-3xl px-4 sm:px-6 md:px-8 py-12 flex flex-col items-center">
        <Typewriter3DTitle className="mb-4 sm:mb-6" />

        <div className="mb-8 sm:mb-10 max-w-xl px-2">
          <p
            key={`subtitle-${language}`}
            className="landing-subtitle text-sm sm:text-base md:text-lg font-normal leading-relaxed transition-opacity duration-200"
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
            className="landing-secondary-btn w-full sm:w-auto min-w-[180px]"
          >
            {t.landing.create_account}
          </Link>
        </div>
      </div>
    </main>
  );
}
