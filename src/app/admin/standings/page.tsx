import prisma from '@/lib/prisma';
import StandingsClient from './StandingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminStandingsPage() {
    let standings: any[] = [];
    try {
        standings = await prisma.leagueStanding.findMany({
            orderBy: { position: 'asc' },
        });
    } catch {
        standings = [];
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black font-brand uppercase tracking-tight text-white mb-2">
                    Standings <span className="text-emerald-400">Control</span>
                </h1>
                <p className="text-white/60 text-sm font-medium">
                    Adjust team standings, match tallies, goal differentials, and total points.
                </p>
            </div>
            <StandingsClient initialStandings={standings} />
        </div>
    );
}
