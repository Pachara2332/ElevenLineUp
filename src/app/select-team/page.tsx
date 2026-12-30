import TeamSelection from '@/features/team/components/TeamSelection';
import Link from 'next/link';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';

export default function SelectTeamPage() {
    return (
        <main className="min-h-screen flex flex-col items-center p-4 md:p-8 bg-slate-950 text-white">
            <div className="w-full max-w-6xl mb-6 flex items-center justify-between">
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-200 font-medium transition-colors border border-slate-800 text-xs"
                >
                    <ChevronLeftIcon className="w-4 h-4 text-emerald-400" />
                    <span>Dashboard</span>
                </Link>
                <span className="font-brand font-extrabold text-white text-base tracking-tight">
                    ELEVEN <span className="text-emerald-400">LINEUP</span>
                </span>
            </div>

            <TeamSelection />
        </main>
    );
}
