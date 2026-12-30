'use client';

import Link from 'next/link';
import { useAuth } from '@/features/auth/hooks/useAuth';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import ThemeSwitcher from '@/components/ThemeSwitcher';

export default function LandingNavbar() {
    const { user } = useAuth();

    if (!user) {
        return (
            <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-2">
                <ThemeSwitcher />
                <LanguageSwitcher />
            </div>
        );
    }

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-end max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-3">
                <ThemeSwitcher />
                <LanguageSwitcher />
                <Link
                    href="/dashboard"
                    aria-label="Go to dashboard"
                    className="w-10 h-10 rounded-full border border-emerald-500/60 overflow-hidden bg-slate-900 flex items-center justify-center hover:border-emerald-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                    {user.avatar ? (
                        <img src={user.avatar} alt={user.name || 'User'} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-emerald-400 text-sm font-bold">
                            {user.name?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                    )}
                </Link>
            </div>
        </nav>
    );
}
