"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const isTh = language === "th";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isTh}
      aria-label={isTh ? "Switch language to English" : "สลับภาษาเป็นภาษาไทย"}
      onClick={() => setLanguage(isTh ? "en" : "th")}
      className="lang-toggle-track relative inline-flex h-8 w-16 shrink-0 items-center rounded-full bg-slate-800 border border-slate-700 p-1 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      {/* Active language label centered in the open half of the pill */}
      <span
        style={{ fontFamily: "'Outfit', sans-serif" }}
        className={`lang-toggle-label pointer-events-none absolute inset-y-0 left-1 w-8 flex items-center justify-center text-[11px] font-bold leading-none tracking-wide transition-opacity duration-200 ${
          isTh ? "opacity-100" : "opacity-0"
        }`}
      >
        TH
      </span>
      <span
        style={{ fontFamily: "'Outfit', sans-serif" }}
        className={`lang-toggle-label pointer-events-none absolute inset-y-0 right-1 w-8 flex items-center justify-center text-[11px] font-bold leading-none tracking-wide transition-opacity duration-200 ${
          !isTh ? "opacity-100" : "opacity-0"
        }`}
      >
        EN
      </span>

      {/* White circular sliding thumb */}
      <span
        aria-hidden="true"
        className={`lang-toggle-thumb inline-block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out ${
          isTh ? "translate-x-8" : "translate-x-0"
        }`}
      />
    </button>
  );
}
