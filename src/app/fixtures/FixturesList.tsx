'use client';

import { useState, useEffect } from 'react';
import LiveMatchThread from '@/features/match/components/LiveMatchThread';
import {
    CalendarDaysIcon,
    ChatBubbleLeftRightIcon,
    XMarkIcon,
    FunnelIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';

export interface FixtureData {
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

export default function FixturesList({ fixtures }: { fixtures: FixtureData[] }) {
    const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'scheduled' | 'finished'>('all');
    const [selectedLeague, setSelectedLeague] = useState<string>('all');
    const [activeLiveMatch, setActiveLiveMatch] = useState<string | null>(null);
    const [predictingMatch, setPredictingMatch] = useState<FixtureData | null>(null);

    const [predHome, setPredHome] = useState(2);
    const [predAway, setPredAway] = useState(1);
    const [savedPredictions, setSavedPredictions] = useState<Record<string, { home: number; away: number }>>({});
    const [predictionNotice, setPredictionNotice] = useState<string | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {
                const stored = localStorage.getItem('match_predictions');
                if (stored) {
                    setSavedPredictions(JSON.parse(stored));
                }
            } catch {
                // ignore
            }
        }
    }, []);

    const leagues = Array.from(new Set(fixtures.map(f => f.league || 'Premier League')));

    const filtered = fixtures.filter(f => {
        const matchesStatus = statusFilter === 'all' ? true : f.status.toLowerCase() === statusFilter;
        const matchesLeague = selectedLeague === 'all' ? true : (f.league || 'Premier League') === selectedLeague;
        return matchesStatus && matchesLeague;
    });

    const handleSavePrediction = async (fixtureId: string) => {
        const updated = {
            ...savedPredictions,
            [fixtureId]: { home: predHome, away: predAway },
        };
        setSavedPredictions(updated);
        try {
            localStorage.setItem('match_predictions', JSON.stringify(updated));
            const storedStats = localStorage.getItem('user_stats_gamification');
            const currentStats = storedStats ? JSON.parse(storedStats) : { totalPlayed: 0, totalWins: 0, streak: 0, xp: 0 };
            currentStats.xp = (currentStats.xp || 0) + 25;
            localStorage.setItem('user_stats_gamification', JSON.stringify(currentStats));
        } catch {
            // ignore
        }

        try {
            await fetch('/api/predictions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fixtureId,
                    homeScore: predHome,
                    awayScore: predAway
                })
            });
        } catch {
            // local fallback saved
        }

        setPredictionNotice('Prediction saved. +25 XP credited.');
        setTimeout(() => {
            setPredictionNotice(null);
            setPredictingMatch(null);
        }, 1200);
    };

    return (
        <div className="space-y-6">
            {/* Filters Bar */}
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-md border border-slate-800 w-full md:w-auto overflow-x-auto">
                    {[
                        { id: 'all', label: 'All Fixtures' },
                        { id: 'live', label: 'Live Now' },
                        { id: 'scheduled', label: 'Upcoming' },
                        { id: 'finished', label: 'Completed' },
                    ].map((tab) => (
                        <button
                            type="button"
                            key={tab.id}
                            onClick={() => setStatusFilter(tab.id as any)}
                            className={`px-3.5 py-2 min-h-[36px] rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                                statusFilter === tab.id
                                    ? 'bg-emerald-600 text-white'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                    <span className="text-slate-400 text-xs font-medium inline-flex items-center gap-1 shrink-0 mr-1">
                        <FunnelIcon className="w-3.5 h-3.5" /> League
                    </span>
                    <button
                        type="button"
                        onClick={() => setSelectedLeague('all')}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                            selectedLeague === 'all'
                                ? 'bg-slate-800 text-white border border-slate-700'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent'
                        }`}
                    >
                        All
                    </button>
                    {leagues.map((lg) => (
                        <button
                            type="button"
                            key={lg}
                            onClick={() => setSelectedLeague(lg)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                                selectedLeague === lg
                                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent'
                            }`}
                        >
                            {lg}
                        </button>
                    ))}
                </div>
            </div>

            {/* Empty / No Results State */}
            {filtered.length === 0 ? (
                <div className="bg-slate-900 rounded-lg p-12 text-center border border-slate-800 space-y-3">
                    <CalendarDaysIcon className="w-8 h-8 text-slate-500 mx-auto" />
                    <h3 className="text-base font-bold text-white">No matches found</h3>
                    <p className="text-slate-400 text-sm max-w-sm mx-auto">
                        No fixtures match your current filters. Adjust your league or status selection.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setStatusFilter('all');
                            setSelectedLeague('all');
                        }}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-md text-xs font-semibold transition-colors cursor-pointer"
                    >
                        Reset Filters
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((fixture) => {
                        const dateObj = new Date(fixture.kickoff);
                        const dateStr = dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
                        const timeStr = dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
                        const isLive = fixture.status.toLowerCase() === 'live';
                        const isFinished = fixture.status.toLowerCase() === 'finished';
                        const userPred = savedPredictions[fixture.id];

                        return (
                            <article
                                key={fixture.id}
                                className={`bg-slate-900 rounded-lg p-5 border flex flex-col justify-between gap-4 shadow-sm ${
                                    isLive ? 'border-rose-500/40' : 'border-slate-800'
                                }`}
                            >
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-xs text-slate-400">
                                            {dateStr} · {timeStr}
                                        </span>
                                        <span
                                            className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${
                                                isLive
                                                    ? 'bg-rose-500/15 text-rose-400 animate-soft-pulse'
                                                    : isFinished
                                                        ? 'bg-slate-800 text-slate-400'
                                                        : 'bg-emerald-500/10 text-emerald-400'
                                            }`}
                                        >
                                            {fixture.status}
                                        </span>
                                    </div>

                                    <div className="space-y-2 mb-4">
                                        <div className="flex justify-between items-center p-2.5 rounded-md bg-slate-950/70">
                                            <span className="font-semibold text-white text-sm truncate pr-2">
                                                {fixture.homeTeam}
                                            </span>
                                            <span className="text-lg font-bold text-emerald-400 tabular-nums min-w-[2rem] text-right">
                                                {fixture.homeScore ?? '-'}
                                            </span>
                                        </div>

                                        <div className="flex justify-between items-center p-2.5 rounded-md bg-slate-950/70">
                                            <span className="font-semibold text-white text-sm truncate pr-2">
                                                {fixture.awayTeam}
                                            </span>
                                            <span className="text-lg font-bold text-emerald-400 tabular-nums min-w-[2rem] text-right">
                                                {fixture.awayScore ?? '-'}
                                            </span>
                                        </div>
                                    </div>

                                    {userPred && (
                                        <div className="px-3 py-1.5 rounded-md bg-emerald-500/10 flex items-center justify-between text-xs text-emerald-400">
                                            <span className="font-medium inline-flex items-center gap-1.5">
                                                <CheckCircleIcon className="w-4 h-4" />
                                                Your Prediction
                                            </span>
                                            <span className="font-bold tabular-nums text-white">
                                                {userPred.home} - {userPred.away}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPredictingMatch(fixture);
                                            if (userPred) {
                                                setPredHome(userPred.home);
                                                setPredAway(userPred.away);
                                            } else {
                                                setPredHome(2);
                                                setPredAway(1);
                                            }
                                        }}
                                        className="flex-1 min-h-[38px] py-2 px-3 rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
                                    >
                                        {userPred ? 'Edit Pick' : 'Predict (+25 XP)'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveLiveMatch(fixture.id)}
                                        className={`min-h-[38px] py-2 px-3 rounded-md border font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                            isLive
                                                ? 'bg-rose-500/15 text-rose-300 border-rose-500/30 hover:bg-rose-500/25'
                                                : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    >
                                        <ChatBubbleLeftRightIcon className="w-4 h-4" />
                                        <span>Chat</span>
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Score Prediction Modal */}
            {predictingMatch && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80"
                    onClick={() => setPredictingMatch(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="w-full max-w-md bg-slate-900 rounded-xl p-6 border border-slate-800 shadow-md relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setPredictingMatch(null)}
                            aria-label="Close predictor"
                            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
                        >
                            <XMarkIcon className="w-5 h-5" />
                        </button>

                        <div className="mb-5">
                            <h3 className="text-lg font-bold text-white">Score Predictor</h3>
                            <p className="text-slate-400 text-xs mt-1">
                                Submit your predicted scoreline to earn +25 XP.
                            </p>
                        </div>

                        {predictionNotice && (
                            <div className="mb-4 p-3 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium text-center">
                                {predictionNotice}
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="p-4 rounded-lg bg-slate-950/70 text-center">
                                <span className="text-xs font-medium text-slate-300 block mb-3 truncate">
                                    {predictingMatch.homeTeam}
                                </span>
                                <div className="flex items-center justify-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setPredHome(Math.max(0, predHome - 1))}
                                        className="w-9 h-9 rounded-md bg-slate-800 text-white font-bold hover:bg-slate-700 cursor-pointer"
                                    >
                                        -
                                    </button>
                                    <span className="text-2xl font-bold text-white w-8 tabular-nums">
                                        {predHome}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setPredHome(predHome + 1)}
                                        className="w-9 h-9 rounded-md bg-slate-800 text-white font-bold hover:bg-slate-700 cursor-pointer"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="p-4 rounded-lg bg-slate-950/70 text-center">
                                <span className="text-xs font-medium text-slate-300 block mb-3 truncate">
                                    {predictingMatch.awayTeam}
                                </span>
                                <div className="flex items-center justify-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setPredAway(Math.max(0, predAway - 1))}
                                        className="w-9 h-9 rounded-md bg-slate-800 text-white font-bold hover:bg-slate-700 cursor-pointer"
                                    >
                                        -
                                    </button>
                                    <span className="text-2xl font-bold text-white w-8 tabular-nums">
                                        {predAway}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setPredAway(predAway + 1)}
                                        className="w-9 h-9 rounded-md bg-slate-800 text-white font-bold hover:bg-slate-700 cursor-pointer"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 flex-wrap">
                            <span className="text-xs text-slate-500">Editable before kickoff</span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPredictingMatch(null)}
                                    className="px-4 min-h-[40px] rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleSavePrediction(predictingMatch.id)}
                                    className="px-4 min-h-[40px] rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer"
                                >
                                    Submit Pick
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Live Match Thread Modal */}
            {activeLiveMatch && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80"
                    onClick={() => setActiveLiveMatch(null)}
                >
                    <div
                        className="w-full max-w-2xl space-y-3"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => setActiveLiveMatch(null)}
                                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-md px-3.5 py-2 font-semibold text-xs border border-slate-800 cursor-pointer"
                            >
                                <XMarkIcon className="w-4 h-4" />
                                <span>Close Chat</span>
                            </button>
                        </div>
                        <LiveMatchThread fixtureId={activeLiveMatch} />
                    </div>
                </div>
            )}
        </div>
    );
}
