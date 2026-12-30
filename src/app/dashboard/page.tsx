'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useRouter } from 'next/navigation';
import DashboardStandings from '@/components/dashboard/DashboardStandings';
import DashboardFixtures from '@/components/dashboard/DashboardFixtures';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  PuzzlePieceIcon,
  UserGroupIcon,
  TrophyIcon,
} from '@heroicons/react/24/outline';

export default function DashboardPage() {
    const { user, isLoading, isAuthenticated } = useAuth();
    const { t } = useLanguage();
    const router = useRouter();
    const [userStats, setUserStats] = useState({
        lineupsCount: 0,
        winRate: 0,
        xp: 0,
        streak: 0,
        badges: [] as string[]
    });

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isLoading, isAuthenticated, router]);

    const fetchUserStats = async () => {
        try {
            let localPlayed = 0;
            let localWins = 0;
            let localXP = 0;
            let localStreak = 0;

            if (typeof window !== 'undefined') {
                try {
                    const raw = localStorage.getItem('user_stats_gamification');
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        localPlayed = Number(parsed.totalPlayed) || 0;
                        localWins = Number(parsed.totalWins) || 0;
                        localXP = Number(parsed.xp) || 0;
                        localStreak = Number(parsed.streak) || 0;
                    }
                } catch {
                    // ignore localStorage parse errors
                }
            }

            const res = await fetch('/api/user/stats');
            if (res.ok) {
                const data = await res.json();
                const serverStats = data.data?.gameStats || {};

                let serverPlayed = 0;
                let serverWins = 0;
                Object.values(serverStats).forEach((stat: any) => {
                    serverPlayed += stat?.totalPlayed || 0;
                    serverWins += stat?.totalWins || 0;
                });

                const totalPlayed = serverPlayed + localPlayed;
                const totalWins = serverWins + localWins;
                const winRate = totalPlayed > 0 ? Math.round((totalWins / totalPlayed) * 100) : 0;
                const totalXP = (Number(data.data?.xp) || 0) + localXP;

                setUserStats({
                    lineupsCount: data.data?.lineupsCount || 0,
                    winRate,
                    xp: totalXP,
                    streak: localStreak || data.data?.streak || 0,
                    badges: data.data?.badges || []
                });
            } else {
                const winRate = localPlayed > 0 ? Math.round((localWins / localPlayed) * 100) : 0;
                setUserStats({
                    lineupsCount: 0,
                    winRate,
                    xp: localXP,
                    streak: localStreak,
                    badges: []
                });
            }
        } catch (error) {
            console.error('Failed to fetch user stats:', error);
        }
    };

    useEffect(() => {
        if (user) {
            fetchUserStats();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 space-y-6">
                    <div className="h-56 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
                    <div className="h-44 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
                </div>
                <div className="lg:col-span-8 space-y-6">
                    <div className="h-96 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
                </div>
            </div>
        );
    }

    if (!user) return null;

    const managerLevel = Math.floor(userStats.xp / 100) + 1;

    return (
        <div className="p-4 md:p-8">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Actions & Stats */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Create Lineup Card */}
                    <section className="bg-slate-900 border border-slate-800 rounded-lg p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-white tracking-tight mb-1.5">
                            {t.dashboard.profile.manager_center}
                        </h2>
                        <p className="text-slate-400 text-sm leading-relaxed mb-6">
                            {t.dashboard.profile.command_squad}
                        </p>

                        <div className="flex flex-col gap-2.5">
                            <button
                                type="button"
                                onClick={() => router.push('/dashboard/create')}
                                className="w-full min-h-[44px] py-2.5 px-4 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                            >
                                {t.dashboard.profile.start_building}
                            </button>

                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => router.push('/community')}
                                    className="min-h-[44px] py-2.5 px-3 rounded-md bg-slate-950 hover:bg-slate-800 text-slate-200 font-medium text-xs border border-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                >
                                    <UserGroupIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span className="truncate">{t.dashboard.menu.community}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.push('/minigames')}
                                    className="min-h-[44px] py-2.5 px-3 rounded-md bg-slate-950 hover:bg-slate-800 text-slate-200 font-medium text-xs border border-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                >
                                    <PuzzlePieceIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span className="truncate">{t.dashboard.menu.minigames}</span>
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* Manager Stats Card */}
                    <section className="bg-slate-900 border border-slate-800 rounded-lg p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-white text-sm flex items-center gap-2">
                                <TrophyIcon className="w-4 h-4 text-emerald-400" />
                                {t.dashboard.stats.title}
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-xs font-semibold">
                                {t.dashboard.labels.level_short} {managerLevel}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                            <div className="bg-slate-950/70 rounded-md p-3.5">
                                <div className="text-xs text-slate-400 font-medium">XP</div>
                                <div className="text-xl font-bold text-white tabular-nums mt-1">
                                    {userStats.xp}
                                </div>
                            </div>

                            <div className="bg-slate-950/70 rounded-md p-3.5">
                                <div className="text-xs text-slate-400 font-medium">{t.dashboard.stats.squads}</div>
                                <div className="text-xl font-bold text-white tabular-nums mt-1">
                                    {userStats.lineupsCount}
                                </div>
                            </div>

                            <div className="bg-slate-950/70 rounded-md p-3.5">
                                <div className="text-xs text-slate-400 font-medium">{t.dashboard.stats.wins}</div>
                                <div className="text-xl font-bold text-emerald-400 tabular-nums mt-1">
                                    {userStats.winRate}%
                                </div>
                            </div>

                            <div className="bg-slate-950/70 rounded-md p-3.5">
                                <div className="text-xs text-slate-400 font-medium">Streak</div>
                                <div className="text-xl font-bold text-white tabular-nums mt-1">
                                    {userStats.streak}
                                </div>
                            </div>
                        </div>

                        {userStats.badges && userStats.badges.length > 0 && (
                            <div className="mt-5 pt-4 border-t border-slate-800">
                                <div className="text-xs font-medium text-slate-400 mb-2.5">
                                    {t.dashboard.labels.recent_badges}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {userStats.badges.slice(0, 3).map((badge, idx) => (
                                        <span
                                            key={idx}
                                            className="bg-slate-950 text-slate-200 text-xs font-medium px-2.5 py-1 rounded-md border border-slate-800"
                                        >
                                            {badge}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </section>
                </div>

                {/* Right Column: Standings & Fixtures */}
                <div className="lg:col-span-8 space-y-6">
                    <DashboardStandings />
                    <DashboardFixtures />
                </div>
            </div>
        </div>
    );
}
