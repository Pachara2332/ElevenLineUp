"use client";

import { SunIcon, MoonIcon } from "@heroicons/react/24/outline";
import { useTheme } from "@/contexts/ThemeContext";

export default function ThemeSwitcher() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to Night mode" : "Switch to Day mode"}
      title={isLight ? "Night mode" : "Day mode"}
      className="w-9 h-9 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      {isLight ? (
        <MoonIcon className="w-4 h-4 text-emerald-400" />
      ) : (
        <SunIcon className="w-4 h-4 text-emerald-400" />
      )}
    </button>
  );
}
