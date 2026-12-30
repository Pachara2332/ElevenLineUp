"use client";

import { useState, useEffect } from "react";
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
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled((prev) => (prev ? y > 20 : y > 40));

        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(
          docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0,
        );
        rafId = 0;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (isLoading || !user) return null;

  const getPageMeta = (path: string) => {
    if (path.startsWith("/dashboard/create") || path.startsWith("/lineups")) {
      return {
        title: t.dashboard.menu.lineups,
        highlight: t.dashboard.highlights.overview,
      };
    }
    if (path.startsWith("/fixtures")) {
      return {
        title: t.dashboard.menu.fixtures,
        highlight: t.dashboard.highlights.overview,
      };
    }
    if (path.startsWith("/community")) {
      return {
        title: t.dashboard.menu.community,
        highlight: t.dashboard.highlights.hub,
      };
    }
    if (path.startsWith("/minigames")) {
      return {
        title: t.dashboard.menu.minigames,
        highlight: t.dashboard.highlights.arena,
      };
    }
    if (path.startsWith("/admin")) {
      return {
        title: t.dashboard.menu.admin,
        highlight: t.dashboard.highlights.settings,
      };
    }
    return {
      title: t.dashboard.menu.dashboard,
      highlight: t.dashboard.highlights.overview,
    };
  };

  const pageMeta = getPageMeta(pathname || "");

  const navItems = [
    {
      href: "/dashboard",
      label: t.dashboard.menu.dashboard,
      match: (p: string) => p === "/dashboard",
    },
    {
      href: "/dashboard/create",
      label: t.dashboard.menu.lineups,
      match: (p: string) =>
        p.startsWith("/dashboard/create") || p.startsWith("/lineups"),
    },
    {
      href: "/fixtures",
      label: t.dashboard.menu.fixtures,
      match: (p: string) => p.startsWith("/fixtures"),
    },
    {
      href: "/community",
      label: t.dashboard.menu.community,
      match: (p: string) => p.startsWith("/community"),
    },
    {
      href: "/minigames",
      label: t.dashboard.menu.minigames,
      match: (p: string) => p.startsWith("/minigames"),
    },
    ...(user.role === "ADMIN"
      ? [
          {
            href: "/admin",
            label: t.dashboard.menu.admin,
            match: (p: string) => p.startsWith("/admin"),
          },
        ]
      : []),
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-[background-color,border-color,padding,box-shadow] duration-200 ease-out border-b ${
          scrolled
            ? "bg-slate-900 border-slate-800 shadow-xs py-2.5"
            : "bg-slate-950 border-slate-800/70 py-3.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex justify-between items-center gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href="/dashboard"
              className={`group flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md transition-all duration-200 ${
                scrolled ? "gap-0" : "gap-3"
              }`}
            >
              <div
                className={`rounded-md overflow-hidden bg-black flex items-center justify-center shrink-0 transition-all duration-200 ease-out ${
                  scrolled
                    ? "w-0 h-0 opacity-0 scale-75 pointer-events-none"
                    : "w-11 h-11 opacity-100 scale-100"
                }`}
              >
                {faviconAvailable ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/favicon.ico"
                    alt="ElevenLineUp"
                    className="w-full h-full object-contain"
                    onError={() => setFaviconAvailable(false)}
                  />
                ) : (
                  <span className="font-brand text-sm font-extrabold text-emerald-400">
                    11
                  </span>
                )}
              </div>

              <div className="flex flex-col">
                <span
                  className={`font-brand font-extrabold tracking-tight leading-none text-white transition-all duration-200 ${
                    scrolled ? "text-lg" : "text-xl md:text-2xl"
                  }`}
                >
                  ELEVEN <span className="text-emerald-400">LINEUP</span>
                </span>

                <div
                  className={`flex items-center gap-1.5 overflow-hidden transition-all duration-200 ease-out ${
                    scrolled
                      ? "max-h-0 opacity-0 -translate-y-1 mt-0"
                      : "max-h-5 opacity-100 translate-y-0 mt-1"
                  }`}
                >
                  <span className="text-emerald-400 font-semibold text-xs leading-none">
                    {pageMeta.title}
                  </span>
                  <span className="text-slate-400 font-medium text-xs leading-none">
                    {pageMeta.highlight}
                  </span>
                </div>
              </div>
            </Link>

            <nav
              className="hidden lg:flex items-center gap-1"
              aria-label="Main navigation"
            >
              {navItems.map((item) => {
                const active = item.match(pathname || "");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      active
                        ? "bg-emerald-500/10 text-emerald-400 font-semibold"
                        : "text-slate-400 hover:text-white hover:bg-slate-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1">
              <NotificationDropdown />
              <ThemeSwitcher />
            </div>

            <LanguageSwitcher />

            <button
              type="button"
              onClick={() => setOpenProfile(true)}
              className="flex items-center gap-2 px-2.5 py-1.5 min-h-[36px] rounded-md bg-slate-900 hover:bg-slate-800 active:scale-[0.98] border border-slate-800 transition-[background-color,border-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <div className="w-6 h-6 rounded-full overflow-hidden border border-slate-700 shrink-0">
                {user.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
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
              {mobileNavOpen ? (
                <XMarkIcon className="w-5 h-5" />
              ) : (
                <Bars3Icon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Subtle 2px scroll-progress bar along the bottom border when scrolled */}
        <div
          aria-hidden="true"
          className={`absolute bottom-0 left-0 h-[2px] bg-emerald-500 transition-opacity duration-200 ${
            scrolled && scrollProgress > 0 ? "opacity-100" : "opacity-0"
          }`}
          style={{ width: `${scrollProgress}%` }}
        />

        {mobileNavOpen && (
          <nav className="lg:hidden border-t border-slate-800 bg-slate-950 px-4 py-3 mt-2.5 space-y-1">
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
