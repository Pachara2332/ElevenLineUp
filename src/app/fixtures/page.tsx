import prisma from '@/lib/prisma';
import FixturesList from './FixturesList';
import DashboardHeader from '@/components/dashboard/DashboardHeader';

export const dynamic = 'force-dynamic';

export interface FixtureItem {
    id: string;
    league?: string;
    homeTeam: string;
    awayTeam: string;
    homeScore?: number | null;
    awayScore?: number | null;
    kickoff: string | Date;
    status: string;
    venue?: string | null;
}

const FALLBACK_FIXTURES: FixtureItem[] = [
    {
        id: 'fix-1',
        league: 'Premier League',
        homeTeam: 'Arsenal',
        awayTeam: 'Chelsea',
        homeScore: 2,
        awayScore: 1,
        kickoff: new Date(Date.now() + 3600000).toISOString(),
        status: 'live',
        venue: 'Emirates Stadium',
    },
    {
        id: 'fix-2',
        league: 'Premier League',
        homeTeam: 'Manchester City',
        awayTeam: 'Liverpool',
        homeScore: null,
        awayScore: null,
        kickoff: new Date(Date.now() + 86400000).toISOString(),
        status: 'scheduled',
        venue: 'Etihad Stadium',
    },
    {
        id: 'fix-3',
        league: 'Premier League',
        homeTeam: 'Tottenham Hotspur',
        awayTeam: 'Manchester United',
        homeScore: 1,
        awayScore: 3,
        kickoff: new Date(Date.now() - 86400000).toISOString(),
        status: 'finished',
        venue: 'Tottenham Hotspur Stadium',
    },
    {
        id: 'fix-4',
        league: 'La Liga',
        homeTeam: 'Real Madrid',
        awayTeam: 'FC Barcelona',
        homeScore: null,
        awayScore: null,
        kickoff: new Date(Date.now() + 172800000).toISOString(),
        status: 'scheduled',
        venue: 'Santiago Bernabéu',
    },
    {
        id: 'fix-5',
        league: 'Serie A',
        homeTeam: 'Inter Milan',
        awayTeam: 'AC Milan',
        homeScore: 0,
        awayScore: 0,
        kickoff: new Date(Date.now() + 7200000).toISOString(),
        status: 'live',
        venue: 'San Siro',
    },
    {
        id: 'fix-6',
        league: 'Bundesliga',
        homeTeam: 'Bayern Munich',
        awayTeam: 'Borussia Dortmund',
        homeScore: 3,
        awayScore: 2,
        kickoff: new Date(Date.now() - 172800000).toISOString(),
        status: 'finished',
        venue: 'Allianz Arena',
    },
];

export default async function PublicFixturesPage() {
    let fixtures: FixtureItem[] = [];

    try {
        const dbFixtures = await prisma.fixture.findMany({
            orderBy: { kickoff: 'asc' },
        });
        if (dbFixtures && dbFixtures.length > 0) {
            fixtures = dbFixtures.map(f => ({
                id: f.id,
                league: (f as any).league || 'Premier League',
                homeTeam: f.homeTeam,
                awayTeam: f.awayTeam,
                homeScore: f.homeScore,
                awayScore: f.awayScore,
                kickoff: f.kickoff.toISOString(),
                status: f.status,
            }));
        } else {
            fixtures = FALLBACK_FIXTURES;
        }
    } catch {
        fixtures = FALLBACK_FIXTURES;
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <DashboardHeader />

            <main className="max-w-7xl mx-auto px-4 md:px-8 pb-16 pt-6 space-y-6">
                <section className="bg-slate-900 rounded-lg p-6 border border-slate-800 shadow-sm">
                    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                        Match Fixtures
                    </h1>
                    <p className="text-slate-400 text-sm mt-1 max-w-2xl">
                        Upcoming schedules, live match chat, and score predictions across European leagues.
                    </p>
                </section>

                <FixturesList fixtures={fixtures as any} />
            </main>
        </div>
    );
}
