"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/hooks/useAuth";
import LogoutButton from "@/components/LogoutButton";
import ProfileDrawer from "@/app/dashboard/ProfileDrawer";
import NotificationDropdown from "./NotificationDropdown";
import { usePathname } from "next/navigation";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeSwitcher from "@/components/ThemeSwitcher";

export default function DashboardHeader() {
  const { user, isLoading } = useAuth();
  const { t } = useLanguage();
  const pathname = usePathname();
  const [openProfile, setOpenProfile] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [faviconAvailable, setFaviconAvailable] = useState(true);

  if (isLoading || !user) return null;

  const navItems = [
    { href: "/dashboard", label: t.dashboard.menu.dashboard, match: (p: string) => p === "/dashboard" },
    { href: "/dashboard/create", label: "Lineups", match: (p: string) => p.startsWith("/dashboard/create") || p.startsWith("/lineups") },
    { href: "/fixtures", label: "Fixtures", match: (p: string) => p.startsWith("/fixtures") },
    { href: "/community", label: t.dashboard.menu.community, match: (p: string) => p.startsWith("/community") },
    { href: "/minigames", label: t.dashboard.menu.minigames, match: (p: string) => p.startsWith("/minigames") },
    ...(user.role === "ADMIN"
      ? [{ href: "/admin", label: "Admin", match: (p: string) => p.startsWith("/admin") }]
      : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex justify-between items-center gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md"
            >
              <div className="w-8 h-8 rounded-md bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                {faviconAvailable ? (
                  <img
                    src="/favicon.ico"
                    alt="ElevenLineUp"
                    className="w-5 h-5 object-contain"
                    onError={() => setFaviconAvailable(false)}
                  />
                ) : (
                  <span className="font-brand text-xs font-extrabold text-emerald-400">11</span>
                )}
              </div>
              <span className="font-brand font-extrabold tracking-tight text-lg text-white">
                ELEVEN <span className="text-emerald-400">LINEUP</span>
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
              {navItems.map((item) => {
                const active = item.match(pathname || "");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      active
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "text-slate-400 hover:text-white hover:bg-slate-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <NotificationDropdown />
            <ThemeSwitcher />
            <LanguageSwitcher />

            <button
              type="button"
              onClick={() => setOpenProfile(true)}
              className="flex items-center gap-2 px-2.5 py-1.5 min-h-[36px] rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <div className="w-6 h-6 rounded-full overflow-hidden border border-slate-700 shrink-0">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="text-xs font-semibold text-slate-200 hidden sm:block max-w-[100px] truncate">
                {t.dashboard.menu.profile}
              </span>
            </button>

            <div className="hidden sm:block">
              <LogoutButton />
            </div>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 min-w-[40px] min-h-[40px] rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              {mobileNavOpen ? <XMarkIcon className="w-5 h-5" /> : <Bars3Icon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav className="lg:hidden border-t border-slate-800 bg-slate-950 px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const active = item.match(pathname || "");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={`block px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "text-slate-300 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 mt-2 border-t border-slate-800 sm:hidden">
              <LogoutButton className="w-full" />
            </div>
          </nav>
        )}
      </header>

      <ProfileDrawer
        open={openProfile}
        onClose={() => setOpenProfile(false)}
        user={{ ...user, avatar: user.avatar ?? undefined }}
      />
    </>
  );
}
