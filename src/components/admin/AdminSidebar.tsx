'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import LogoutButton from '@/components/LogoutButton';

export default function AdminSidebar() {
    const pathname = usePathname();
    const { t } = useLanguage();

    const getLinkClass = (path: string) => {
        const isActive = path === '/admin'
            ? pathname === '/admin'
            : pathname === path || pathname?.startsWith(`${path}/`);

        return isActive
            ? 'block px-3.5 py-2.5 rounded-md transition-colors bg-emerald-600 text-white font-semibold text-xs'
            : 'block px-3.5 py-2.5 rounded-md transition-colors text-slate-400 hover:bg-slate-900 hover:text-white font-medium text-xs';
    };

    return (
        <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col text-white shrink-0">
            <div className="p-6 pb-4 border-b border-slate-800">
                <h2 className="text-lg font-bold tracking-tight text-white">{t.admin.panel_title}</h2>
                <p className="text-emerald-400 text-xs font-medium mt-0.5">ElevenLineUp Admin</p>
            </div>

            <nav className="mt-4 flex flex-col gap-1 px-4 flex-1">
                <Link href="/admin" className={getLinkClass('/admin')}>
                    {t.admin.menu.dashboard}
                </Link>
                <Link href="/admin/standings" className={getLinkClass('/admin/standings')}>
                    {t.admin.menu.standings}
                </Link>
                <Link href="/admin/fixtures" className={getLinkClass('/admin/fixtures')}>
                    {t.admin.menu.fixtures}
                </Link>
                <div className="my-2 border-t border-slate-800" />
                <Link href="/admin/users" className={getLinkClass('/admin/users')}>
                    {t.admin.menu.users}
                </Link>
                <Link href="/admin/posts" className={getLinkClass('/admin/posts')}>
                    {t.admin.menu.posts}
                </Link>
            </nav>

            <div className="p-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                    <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors font-medium">
                        <ChevronLeftIcon className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{t.admin.menu.back}</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <ThemeSwitcher />
                        <LanguageSwitcher />
                    </div>
                </div>
                <LogoutButton className="w-full" />
            </div>
        </aside>
    );
}
