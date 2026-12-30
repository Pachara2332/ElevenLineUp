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
      className="w-9 h-9 rounded-full text-slate-400 hover:text-white hover:bg-slate-800/60 active:scale-95 inline-flex items-center justify-center transition-[color,background-color,transform] duration-150 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      {isLight ? (
        <MoonIcon className="w-5 h-5" />
      ) : (
        <SunIcon className="w-5 h-5" />
      )}
    </button>
  );
}
