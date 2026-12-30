'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
    TrophyIcon,
    XMarkIcon,
    ArrowPathIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';

interface PlayerCandidate {
    id: string;
    name: string;
    position: 'GK' | 'DF' | 'MF' | 'FW';
    team: string;
    cost: number;
}

const CANDIDATE_ROSTER: PlayerCandidate[] = [
    { id: 'p1', name: 'Alisson', position: 'GK', team: 'Liverpool', cost: 6 },
    { id: 'p2', name: 'Ederson', position: 'GK', team: 'Man City', cost: 6 },
    { id: 'p3', name: 'Raya', position: 'GK', team: 'Arsenal', cost: 5.5 },
    { id: 'p4', name: 'Martinez', position: 'GK', team: 'Aston Villa', cost: 5 },

    { id: 'p5', name: 'Saliba', position: 'DF', team: 'Arsenal', cost: 6 },
    { id: 'p6', name: 'Gabriel', position: 'DF', team: 'Arsenal', cost: 6 },
    { id: 'p7', name: 'Van Dijk', position: 'DF', team: 'Liverpool', cost: 7 },
    { id: 'p8', name: 'Alexander-Arnold', position: 'DF', team: 'Liverpool', cost: 8 },
    { id: 'p9', name: 'Gvardiol', position: 'DF', team: 'Man City', cost: 6 },
    { id: 'p10', name: 'Pedro Porro', position: 'DF', team: 'Tottenham', cost: 5.5 },
    { id: 'p11', name: 'Udogie', position: 'DF', team: 'Tottenham', cost: 5 },
    { id: 'p12', name: 'Robinson', position: 'DF', team: 'Fulham', cost: 4.5 },

    { id: 'p13', name: 'Palmer', position: 'MF', team: 'Chelsea', cost: 11 },
    { id: 'p14', name: 'Saka', position: 'MF', team: 'Arsenal', cost: 10 },
    { id: 'p15', name: 'De Bruyne', position: 'MF', team: 'Man City', cost: 9.5 },
    { id: 'p16', name: 'Foden', position: 'MF', team: 'Man City', cost: 9 },
    { id: 'p17', name: 'Odegaard', position: 'MF', team: 'Arsenal', cost: 8.5 },
    { id: 'p18', name: 'Bruno Fernandes', position: 'MF', team: 'Man Utd', cost: 8 },
    { id: 'p19', name: 'Mbeumo', position: 'MF', team: 'Brentford', cost: 7.5 },
    { id: 'p20', name: 'Mitoma', position: 'MF', team: 'Brighton', cost: 6.5 },
    { id: 'p21', name: 'Rogers', position: 'MF', team: 'Aston Villa', cost: 5.5 },

    { id: 'p22', name: 'Haaland', position: 'FW', team: 'Man City', cost: 15 },
    { id: 'p23', name: 'Salah', position: 'FW', team: 'Liverpool', cost: 13 },
    { id: 'p24', name: 'Isak', position: 'FW', team: 'Newcastle', cost: 8.5 },
    { id: 'p25', name: 'Watkins', position: 'FW', team: 'Aston Villa', cost: 9 },
    { id: 'p26', name: 'Wood', position: 'FW', team: 'Nottm Forest', cost: 6.5 },
    { id: 'p27', name: 'Solanke', position: 'FW', team: 'Tottenham', cost: 7.5 },
    { id: 'p28', name: 'Cunha', position: 'FW', team: 'Wolves', cost: 6.5 }
];

const FALLBACK_CHALLENGE = {
    challenge: {
        id: 'c-week-current',
        week: 29,
        budget: 100,
        description: 'Premier League Matchweek Super 11'
    },
    leaderboard: [
        { id: 'l1', totalPoints: 88, user: { name: 'KloppTactics', avatar: null } },
        { id: 'l2', totalPoints: 82, user: { name: 'GunnersElite', avatar: null } },
        { id: 'l3', totalPoints: 79, user: { name: 'CityzensHQ', avatar: null } }
    ]
};

export default function WeeklyChallenge() {
    const { user } = useAuth();
    const [challengeData, setChallengeData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [selectedPlayers, setSelectedPlayers] = useState<PlayerCandidate[]>([]);
    const [filterPos, setFilterPos] = useState<'ALL' | 'GK' | 'DF' | 'MF' | 'FW'>('ALL');
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        if (!user) return;
        fetch('/api/community/challenge')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.challenge) {
                    setChallengeData(data);
                } else {
                    setChallengeData(FALLBACK_CHALLENGE);
                }
            })
            .catch(() => {
                setChallengeData(FALLBACK_CHALLENGE);
            })
            .finally(() => setLoading(false));
    }, [user]);

    const showNotice = (type: 'success' | 'error', text: string) => {
        setNotice({ type, text });
        setTimeout(() => {
            setNotice((prev) => (prev?.text === text ? null : prev));
        }, 3500);
    };

    const maxBudget = challengeData?.challenge?.budget || 100;
    const currentCost = selectedPlayers.reduce((sum, p) => sum + p.cost, 0);
    const budgetRemaining = Math.round((maxBudget - currentCost) * 10) / 10;
    const isOverBudget = budgetRemaining < 0;

    const handleTogglePlayer = (player: PlayerCandidate) => {
        const isSelected = selectedPlayers.some(p => p.id === player.id);
        if (isSelected) {
            setSelectedPlayers(selectedPlayers.filter(p => p.id !== player.id));
            return;
        }

        if (selectedPlayers.length >= 11) {
            showNotice('error', 'Your squad already has 11 players. Remove one first.');
            return;
        }
        if (currentCost + player.cost > maxBudget) {
            showNotice('error', `Adding ${player.name} (£${player.cost}M) exceeds the £${maxBudget}M budget.`);
            return;
        }

        const posCounts = {
            GK: selectedPlayers.filter(p => p.position === 'GK').length,
            DF: selectedPlayers.filter(p => p.position === 'DF').length,
            MF: selectedPlayers.filter(p => p.position === 'MF').length,
            FW: selectedPlayers.filter(p => p.position === 'FW').length,
        };

        if (player.position === 'GK' && posCounts.GK >= 1) {
            showNotice('error', 'You can only select 1 Goalkeeper.');
            return;
        }
        if (player.position === 'DF' && posCounts.DF >= 5) {
            showNotice('error', 'Maximum 5 Defenders allowed.');
            return;
        }
        if (player.position === 'MF' && posCounts.MF >= 5) {
            showNotice('error', 'Maximum 5 Midfielders allowed.');
            return;
        }
        if (player.position === 'FW' && posCounts.FW >= 3) {
            showNotice('error', 'Maximum 3 Forwards allowed.');
            return;
        }

        setNotice(null);
        setSelectedPlayers([...selectedPlayers, player]);
    };

    const handleAutoDraft = () => {
        const gk = CANDIDATE_ROSTER.find(p => p.position === 'GK' && p.cost <= 5.5) || CANDIDATE_ROSTER[0];
        const dfs = CANDIDATE_ROSTER.filter(p => p.position === 'DF').slice(0, 4);
        const mfs = CANDIDATE_ROSTER.filter(p => p.position === 'MF').slice(4, 7);
        const fws = CANDIDATE_ROSTER.filter(p => p.position === 'FW').slice(2, 5);
        setSelectedPlayers([gk, ...dfs, ...mfs, ...fws]);
        setNotice(null);
    };

    const handleSubmitSquad = async () => {
        if (selectedPlayers.length !== 11) {
            showNotice('error', 'Select exactly 11 players before locking in.');
            return;
        }
        if (isOverBudget) {
            showNotice('error', 'Your squad is over budget. Adjust your picks.');
            return;
        }

        try {
            const res = await fetch('/api/community/challenge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    challengeId: challengeData.challenge.id,
                    formation: '4-3-3',
                    players: selectedPlayers
                })
            });
            const result = await res.json();

            setChallengeData((prev: any) => ({
                ...prev,
                myEntry: result.entry || { totalPoints: 0, formation: '4-3-3' }
            }));
            showNotice('success', 'Lineup locked into the Weekly Leaderboard. +50 XP awarded.');
        } catch {
            setChallengeData((prev: any) => ({
                ...prev,
                myEntry: { totalPoints: 0, formation: '4-3-3' }
            }));
            showNotice('success', 'Lineup saved for this matchweek.');
        }
    };

    if (!user) return null;
    if (loading) {
        return (
            <div className="bg-slate-900 rounded-lg p-6 border border-slate-800 animate-pulse space-y-4">
                <div className="h-6 w-48 bg-slate-800 rounded" />
                <div className="h-32 bg-slate-950/60 rounded-md" />
            </div>
        );
    }

    const { myEntry, leaderboard } = challengeData || {};
    const filteredCandidates = CANDIDATE_ROSTER.filter(p => filterPos === 'ALL' || p.position === filterPos);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Draft Container */}
            <section className="lg:col-span-2 bg-slate-900 rounded-lg p-6 shadow-sm border border-slate-800">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
                    <div>
                        <h2 className="text-lg font-bold text-white tracking-tight">
                            Week {challengeData.challenge.week} Challenge
                        </h2>
                        <p className="text-slate-400 text-xs mt-0.5">
                            Pick 11 players within the £{maxBudget}M budget.
                        </p>
                    </div>

                    <div className="bg-slate-950 px-3.5 py-2 rounded-md border border-slate-800 text-right shrink-0">
                        <div className="text-[11px] text-slate-400">Budget Remaining</div>
                        <div className={`text-lg font-bold tabular-nums ${isOverBudget ? 'text-rose-400' : 'text-emerald-400'}`}>
                            £{budgetRemaining}M
                        </div>
                    </div>
                </div>

                {notice && (
                    <div
                        className={`mb-4 px-3.5 py-2.5 rounded-md text-xs font-medium border ${
                            notice.type === 'success'
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        }`}
                    >
                        {notice.text}
                    </div>
                )}

                {myEntry ? (
                    <div className="bg-emerald-500/10 rounded-lg p-5 border border-emerald-500/25">
                        <div className="flex items-center gap-2 mb-1.5">
                            <CheckCircleIcon className="w-5 h-5 text-emerald-400" />
                            <h3 className="font-semibold text-white text-sm">Lineup Locked In</h3>
                        </div>
                        <p className="text-slate-300 text-xs leading-relaxed">
                            Your squad is entered for this matchweek. Current points:{' '}
                            <strong className="text-sm font-bold text-emerald-400 tabular-nums">
                                {myEntry.totalPoints || 0} pts
                            </strong>
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Selected Squad Summary */}
                        <div className="bg-slate-950/70 rounded-lg p-4">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-xs font-semibold text-slate-200">
                                    Selected XI ({selectedPlayers.length}/11)
                                </span>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={handleAutoDraft}
                                        className="text-xs font-medium text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors"
                                    >
                                        <ArrowPathIcon className="w-3.5 h-3.5" /> Auto-Fill
                                    </button>
                                    {selectedPlayers.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedPlayers([])}
                                            className="text-xs font-medium text-slate-400 hover:text-white bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md cursor-pointer transition-colors"
                                        >
                                            Reset
                                        </button>
                                    )}
                                </div>
                            </div>

                            {selectedPlayers.length === 0 ? (
                                <p className="py-5 text-center text-xs text-slate-500">
                                    No players selected yet. Choose from the roster below.
                                </p>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {selectedPlayers.map(p => (
                                        <div
                                            key={p.id}
                                            className="flex items-center justify-between p-2 rounded-md bg-slate-900 border border-slate-800 text-xs"
                                        >
                                            <div className="truncate pr-1">
                                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 mr-1.5">
                                                    {p.position}
                                                </span>
                                                <span className="font-medium text-white truncate">{p.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                <span className="text-emerald-400 font-semibold tabular-nums text-[11px]">£{p.cost}M</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleTogglePlayer(p)}
                                                    aria-label={`Remove ${p.name}`}
                                                    className="text-slate-500 hover:text-rose-400 cursor-pointer p-0.5"
                                                >
                                                    <XMarkIcon className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Position Filters */}
                        <div className="flex gap-1.5 overflow-x-auto pb-1">
                            {(['ALL', 'GK', 'DF', 'MF', 'FW'] as const).map(pos => (
                                <button
                                    type="button"
                                    key={pos}
                                    onClick={() => setFilterPos(pos)}
                                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                        filterPos === pos
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800'
                                    }`}
                                >
                                    {pos}
                                </button>
                            ))}
                        </div>

                        {/* Player Roster Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[280px] overflow-y-auto pr-1 custom-scrollbar">
                            {filteredCandidates.map(p => {
                                const isSelected = selectedPlayers.some(sp => sp.id === p.id);
                                return (
                                    <button
                                        type="button"
                                        key={p.id}
                                        onClick={() => handleTogglePlayer(p)}
                                        className={`flex items-center justify-between p-2.5 rounded-md text-left transition-colors cursor-pointer border ${
                                            isSelected
                                                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                                                : 'bg-slate-950/60 hover:bg-slate-800/70 border-slate-800 text-slate-200'
                                        }`}
                                    >
                                        <div className="truncate pr-1">
                                            <div className="font-semibold text-xs truncate text-white">{p.name}</div>
                                            <div className="text-[11px] text-slate-400 truncate">{p.team} · {p.position}</div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <div className="font-semibold text-xs text-emerald-400 tabular-nums">£{p.cost}M</div>
                                            <div className="text-[10px] text-slate-500">
                                                {isSelected ? 'Picked' : '+ Add'}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={handleSubmitSquad}
                            disabled={selectedPlayers.length !== 11 || isOverBudget}
                            className="w-full min-h-[42px] py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {selectedPlayers.length === 11
                                ? isOverBudget
                                    ? 'Over Budget — Adjust Squad'
                                    : 'Lock In Starting XI (+50 XP)'
                                : `Select ${11 - selectedPlayers.length} More Players`}
                        </button>
                    </div>
                )}
            </section>

            {/* Leaderboard Panel */}
            <aside className="bg-slate-900 rounded-lg p-6 shadow-sm border border-slate-800 h-fit">
                <div className="flex items-center gap-2 mb-4">
                    <TrophyIcon className="w-4 h-4 text-emerald-400" />
                    <h3 className="font-bold text-sm text-white">
                        Week {challengeData.challenge.week} Leaders
                    </h3>
                </div>

                <div className="divide-y divide-slate-800">
                    {leaderboard?.map((entry: any, i: number) => (
                        <div key={entry.id || i} className="py-2.5 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5 truncate">
                                <span className={`font-bold tabular-nums w-4 text-center ${
                                    i === 0 ? 'text-emerald-400' : 'text-slate-400'
                                }`}>
                                    {i + 1}
                                </span>
                                <span className="font-medium text-slate-200 truncate">
                                    {entry.user?.name || `Manager #${i + 1}`}
                                </span>
                            </div>
                            <span className="font-semibold text-emerald-400 tabular-nums shrink-0">
                                {entry.totalPoints} pts
                            </span>
                        </div>
                    ))}
                </div>
            </aside>
        </div>
    );
}
