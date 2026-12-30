import prisma from '@/lib/prisma';
import FixturesClient from './FixturesClient';

export const dynamic = 'force-dynamic';

export default async function AdminFixturesPage() {
    let fixtures: any[] = [];
    try {
        fixtures = await prisma.fixture.findMany({
            orderBy: { kickoff: 'asc' },
        });
    } catch {
        fixtures = [];
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black font-brand uppercase tracking-tight text-white mb-2">
                    Fixture <span className="text-emerald-400">Management</span>
                </h1>
                <p className="text-white/60 text-sm font-medium">
                    Configure match schedules, input official scorelines, and toggle live match statuses.
                </p>
            </div>
            <FixturesClient initialFixtures={fixtures} />
        </div>
    );
}
