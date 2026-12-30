import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import PublicProfileSceneClient from "@/components/profile/PublicProfileSceneClient";
import FollowButton from "@/components/community/FollowButton";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";

export const dynamic = "force-dynamic";

type Props = {
    params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { username } = await params;
    let user: any = null;
    try {
        user = await prisma.user.findUnique({
            where: { username },
            select: { name: true, username: true, avatar: true }
        });
    } catch {
        return { title: "Tactical Profile | ElevenLineUp" };
    }

    if (!user) {
        return { title: "User Not Found | ElevenLineUp" };
    }

    return {
        title: `${user.name} (@${user.username}) | ElevenLineUp`,
        description: `Check out ${user.name}'s football tactical profile, stats, and badges on ElevenLineUp.`,
        openGraph: {
            title: `${user.name} (@${user.username}) | ElevenLineUp`,
            description: `Check out ${user.name}'s football tactical profile, stats, and badges on ElevenLineUp.`,
        }
    };
}

export default async function PublicProfilePage({ params }: Props) {
    const { username } = await params;

    let user: any = null;
    try {
        user = await prisma.user.findUnique({
            where: { username },
            include: {
                userStats: true,
                favoriteTeams: {
                    include: { team: true }
                },
                quizAttempts: {
                    orderBy: { createdAt: "desc" },
                    take: 5,
                    include: { quiz: true }
                }
            }
        });
    } catch {
        user = null;
    }

    if (!user) {
        notFound();
    }

    const stats = user.userStats || { xp: 0, streak: 0, predictionAccuracy: 0, totalQuizzes: 0, badges: [] };
    const highestBadge = stats.badges.length > 0 ? stats.badges[stats.badges.length - 1] : "First Team Squad";

    return (
        <div className="min-h-screen bg-slate-950 text-white pb-16">
            <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800 px-4 py-3.5 mb-8">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-200 font-medium border border-slate-800 text-xs transition-colors"
                    >
                        <ChevronLeftIcon className="w-4 h-4 text-emerald-400" />
                        <span>Dashboard</span>
                    </Link>
                    <span className="font-brand font-extrabold text-white text-base tracking-tight">
                        ELEVEN <span className="text-emerald-400">LINEUP</span>
                    </span>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-4 space-y-6">
                <PublicProfileSceneClient />

                {/* Profile Header */}
                <section className="bg-slate-900 rounded-lg p-6 md:p-8 border border-slate-800 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-6">
                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border-2 border-emerald-500/60 relative shrink-0 bg-slate-800">
                        {user.avatar ? (
                            <Image src={user.avatar} alt={user.name} fill className="object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-emerald-400">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>

                    <div className="flex-1 text-center md:text-left min-w-0">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">{user.name}</h1>
                                <p className="text-sm text-emerald-400 font-medium">@{user.username}</p>
                            </div>
                            <div>
                                <FollowButton targetUserId={user.userId} initialIsFollowing={false} />
                            </div>
                        </div>

                        <div className="inline-flex items-center px-3 py-1 bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 rounded-full font-medium text-xs">
                            {highestBadge}
                        </div>

                        {stats.badges.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                                {stats.badges.map((badge: string, idx: number) => (
                                    <span
                                        key={idx}
                                        className="bg-slate-950 border border-slate-800 text-slate-300 text-xs font-medium px-2.5 py-1 rounded-md"
                                    >
                                        {badge}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Stats Row */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-900 rounded-lg p-5 border border-slate-800 text-center">
                        <div className="text-xs font-medium text-slate-400 mb-1">Total XP</div>
                        <div className="text-3xl font-bold text-emerald-400 tabular-nums">{stats.xp.toLocaleString()}</div>
                    </div>
                    <div className="bg-slate-900 rounded-lg p-5 border border-slate-800 text-center">
                        <div className="text-xs font-medium text-slate-400 mb-1">Daily Streak</div>
                        <div className="text-3xl font-bold text-white tabular-nums">{stats.streak}</div>
                    </div>
                    <div className="bg-slate-900 rounded-lg p-5 border border-slate-800 text-center">
                        <div className="text-xs font-medium text-slate-400 mb-1">Prediction Accuracy</div>
                        <div className="text-3xl font-bold text-white tabular-nums">{stats.predictionAccuracy}%</div>
                    </div>
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Favorite Teams */}
                    <section className="bg-slate-900 rounded-lg p-6 border border-slate-800">
                        <h2 className="text-base font-bold text-white mb-4">Favorite Teams</h2>
                        {user.favoriteTeams.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3">
                                {user.favoriteTeams.map((ft: any) => (
                                    <div key={ft.teamId} className="flex items-center gap-3 p-3 rounded-md bg-slate-950/70">
                                        <div className="w-8 h-8 relative shrink-0">
                                            <Image src={ft.team.logo} alt={ft.team.name} fill className="object-contain" />
                                        </div>
                                        <span className="font-medium text-sm text-slate-200 truncate">{ft.team.name}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-400 text-sm py-6 text-center bg-slate-950/50 rounded-md">
                                No favorite teams selected yet.
                            </p>
                        )}
                    </section>

                    {/* Recent Quiz Activity */}
                    <section className="bg-slate-900 rounded-lg p-6 border border-slate-800">
                        <h2 className="text-base font-bold text-white mb-4">Recent Quiz Activity</h2>
                        {user.quizAttempts.length > 0 ? (
                            <div className="divide-y divide-slate-800">
                                {user.quizAttempts.map((attempt: any) => (
                                    <div key={attempt.id} className="flex justify-between items-center py-3 first:pt-0 last:pb-0">
                                        <div>
                                            <div className="font-semibold text-white text-sm">
                                                {attempt.quiz.type.replace(/_/g, " ")}
                                            </div>
                                            <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                                                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium text-[11px]">
                                                    {attempt.quiz.difficulty}
                                                </span>
                                                <span>{new Date(attempt.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <div className={`font-semibold text-sm tabular-nums ${attempt.isCorrect ? "text-emerald-400" : "text-rose-400"}`}>
                                            {attempt.isCorrect ? `+${attempt.xpEarned} XP` : "Missed"}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-400 text-sm py-6 text-center bg-slate-950/50 rounded-md">
                                No quiz activity recorded yet.
                            </p>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
