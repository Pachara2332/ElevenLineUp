"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import LogoutButton from "@/components/LogoutButton";
import NotificationBell from "@/components/NotificationBell";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeSwitcher from "@/components/ThemeSwitcher";

interface NavbarProps {
  title?: string;
  subtitle?: string;
}

export default function Navbar({ title = "Eleven", subtitle }: NavbarProps) {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user) {
    return (
      <header className="flex justify-end gap-2 mb-6 max-w-7xl mx-auto px-4 py-4">
        <ThemeSwitcher />
        <LanguageSwitcher />
      </header>
    );
  }

  const navItems = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/create", label: "Lineups" },
    { href: "/fixtures", label: "Fixtures" },
    { href: "/community", label: "Community" },
    { href: "/minigames", label: "Minigames" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800 mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/dashboard" className="flex flex-col hover:opacity-90 transition-opacity">
            <span className="font-brand text-lg font-extrabold text-white leading-tight tracking-tight">
              {title} <span className="text-emerald-400">LineUp</span>
            </span>
            {subtitle && (
              <span className="text-xs text-slate-400 font-medium">
                {subtitle}
              </span>
            )}
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <nav className="hidden md:flex items-center gap-1 mr-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "text-slate-400 hover:text-white hover:bg-slate-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 pl-3 border-l border-slate-800">
              <ThemeSwitcher />
              <LanguageSwitcher />
              <NotificationBell />
              <LogoutButton />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
