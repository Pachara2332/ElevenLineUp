'use client';

import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import {
    UsersIcon,
    ViewColumnsIcon,
    ChatBubbleLeftRightIcon,
    CalendarDaysIcon,
    ArrowUpRightIcon,
} from '@heroicons/react/24/outline';

type OverviewProps = {
    usersCount: number;
    lineupsCount: number;
    postsCount: number;
    fixturesCount: number;
};

export default function AdminOverviewClient({ usersCount, lineupsCount, postsCount, fixturesCount }: OverviewProps) {
    const { t } = useLanguage();

    return (
        <div className="space-y-6">
            <section className="bg-slate-900 rounded-lg p-6 border border-slate-800 shadow-sm">
                <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                    {t.admin.dashboard.title}
                </h1>
                <p className="text-slate-400 text-sm mt-1 max-w-xl">
                    {t.admin.dashboard.subtitle}
                </p>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title={t.admin.dashboard.total_users}
                    value={usersCount}
                    icon={<UsersIcon className="w-5 h-5 text-emerald-400" />}
                />
                <StatCard
                    title={t.admin.dashboard.total_lineups}
                    value={lineupsCount}
                    icon={<ViewColumnsIcon className="w-5 h-5 text-emerald-400" />}
                />
                <StatCard
                    title={t.admin.dashboard.total_posts}
                    value={postsCount}
                    icon={<ChatBubbleLeftRightIcon className="w-5 h-5 text-emerald-400" />}
                />
                <StatCard
                    title={t.admin.dashboard.total_fixtures}
                    value={fixturesCount}
                    icon={<CalendarDaysIcon className="w-5 h-5 text-emerald-400" />}
                />
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ActionCard
                    href="/admin/standings"
                    title={t.admin.dashboard.manage_standings}
                    desc={t.admin.dashboard.manage_standings_desc}
                />
                <ActionCard
                    href="/admin/fixtures"
                    title={t.admin.dashboard.manage_fixtures}
                    desc={t.admin.dashboard.manage_fixtures_desc}
                />
                <ActionCard
                    href="/admin/users"
                    title={t.admin.dashboard.manage_users}
                    desc={t.admin.dashboard.manage_users_desc}
                />
                <ActionCard
                    href="/admin/posts"
                    title={t.admin.dashboard.moderate_posts}
                    desc={t.admin.dashboard.moderate_posts_desc}
                />
            </section>
        </div>
    );
}

function StatCard({
    title,
    value,
    icon,
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
}) {
    return (
        <div className="bg-slate-900 p-5 rounded-lg border border-slate-800 shadow-sm flex justify-between items-start">
            <div>
                <h3 className="text-xs font-medium text-slate-400 mb-1.5">{title}</h3>
                <p className="text-3xl font-bold text-white tabular-nums">{value}</p>
            </div>
            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-md">
                {icon}
            </div>
        </div>
    );
}

function ActionCard({
    href,
    title,
    desc,
}: {
    href: string;
    title: string;
    desc: string;
}) {
    return (
        <Link
            href={href}
            className="bg-slate-900 block p-6 rounded-lg border border-slate-800 hover:border-emerald-500/40 transition-colors group shadow-sm"
        >
            <div className="flex justify-between items-start gap-4 mb-2">
                <h2 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
                    {title}
                </h2>
                <ArrowUpRightIcon className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 shrink-0 transition-colors" />
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
                {desc}
            </p>
        </Link>
    );
}
