import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { StaticPitch } from "@/components/lineup/StaticPitch";
import { ShareButton } from "@/components/lineup/ShareButton";
import Link from "next/link";
import { Metadata } from "next";
import { HeartIcon, LockClosedIcon } from "@heroicons/react/24/outline";

export const dynamic = "force-dynamic";

interface LineupPageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: LineupPageProps): Promise<Metadata> {
    const { slug } = await params;

    let lineup: any = null;
    try {
        lineup = await prisma.lineup.findUnique({
            where: { slug },
            include: {
                team: { select: { name: true } },
                user: { select: { name: true, username: true } },
                slots: true,
            },
        });
    } catch {
        return { title: "Squad Lineup | ElevenLineUp" };
    }

    if (!lineup) return {};

    const playerNames = lineup.slots
        .map((s: any) => s.playerName)
        .filter(Boolean)
        .slice(0, 3)
        .join(", ");

    const title = `${lineup.team?.name || lineup.name} ${lineup.formation} Lineup`;
    const description = `Check out this ${lineup.formation} lineup featuring ${playerNames}${playerNames ? " and more" : ""}, created by ${lineup.user.name}.`;

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            images: [{ url: `/api/og/lineup/${lineup.slug}`, width: 1200, height: 630, alt: `${lineup.name} Lineup Image` }],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [`/api/og/lineup/${lineup.slug}`],
        },
    };
}

export default async function PublicLineupPage({ params }: LineupPageProps) {
    const { slug } = await params;

    let lineup: any = null;
    try {
        lineup = await prisma.lineup.findUnique({
            where: { slug },
            include: {
                slots: true,
                team: true,
                user: {
                    select: { name: true, username: true, avatar: true, userId: true },
                },
                _count: { select: { likes: true } },
            },
        });
    } catch {
        lineup = null;
    }

    if (!lineup) {
        notFound();
    }

    if (!lineup.isPublic) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 text-center space-y-4 max-w-sm w-full">
                    <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-300">
                        <LockClosedIcon className="w-6 h-6" />
                    </div>
                    <h1 className="text-xl font-bold text-white">Private Lineup</h1>
                    <p className="text-sm text-slate-400">This lineup is set to private by its creator.</p>
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-md hover:bg-emerald-500 transition-colors"
                    >
                        Go Home
                    </Link>
                </div>
            </div>
        );
    }

    const sortedSlots = [...lineup.slots].sort((a: any, b: any) => b.y - a.y);

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <div className="bg-slate-900 border-b border-slate-800 py-10 px-4">
                <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-5">
                    <div className="flex items-center gap-4">
                        {lineup.team && (
                            <img
                                src={lineup.team.logo}
                                alt={lineup.team.name}
                                className="w-14 h-14 object-contain shrink-0"
                            />
                        )}
                        <div className="text-left">
                            <h1 className="text-2xl md:text-4xl font-bold text-white tracking-tight">
                                {lineup.name}
                            </h1>
                            <div className="flex items-center gap-2.5 mt-1.5 text-slate-300">
                                <span className="bg-emerald-500/15 text-emerald-400 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-emerald-500/25">
                                    {lineup.formation}
                                </span>
                                <span className="text-sm text-slate-400">{lineup.team?.name}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-950 px-4 py-2 rounded-lg border border-slate-800">
                        {lineup.user.avatar ? (
                            <img src={lineup.user.avatar} className="w-7 h-7 rounded-full border border-slate-700" alt={lineup.user.name} />
                        ) : (
                            <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs text-emerald-400">
                                {lineup.user.name.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="text-xs">
                            <span className="text-slate-400">Created by </span>
                            <Link
                                href={`/u/${lineup.user.username || lineup.user.userId}`}
                                className="font-semibold text-white hover:text-emerald-400 transition-colors"
                            >
                                {lineup.user.name}
                            </Link>
                        </div>
                        <span className="text-slate-700">|</span>
                        <div className="flex items-center gap-1 text-slate-300 text-xs">
                            <HeartIcon className="w-4 h-4 text-emerald-400" />
                            <span className="font-semibold tabular-nums">{lineup._count.likes}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-10">
                <StaticPitch slots={sortedSlots} />

                <div className="mt-10 flex justify-center gap-3">
                    <Link
                        href="/dashboard/create"
                        className="btn-primary-green text-sm"
                    >
                        Create Your Own
                    </Link>
                    <ShareButton />
                </div>
            </div>
        </div>
    );
}
