'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState, useRef, useEffect } from 'react';
import {
    CalendarDaysIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ChevronDownIcon,
    XMarkIcon,
    ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import { useLanguage } from "@/contexts/LanguageContext";
import translationsEn from "@/locales/en.json";
import translationsTh from "@/locales/th.json";
import LiveMatchThread from '@/features/match/components/LiveMatchThread';

interface Match {
    id: string;
    league: string;
    homeTeam: string;
    awayTeam: string;
    homeTeamId?: string;
    awayTeamId?: string;
    matchDate: string;
    venue: string;
    status: string;
    kickoff?: string;
}

const LEAGUES = [
    { id: 'PL', name: 'Premier League', icon: 'https://upload.wikimedia.org/wikipedia/en/f/f2/Premier_League_Logo.svg' },
    { id: 'SA', name: 'Serie A', icon: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Serie_A.png' },
    { id: 'PD', name: 'La Liga', icon: 'https://crests.football-data.org/PD.png' },
    { id: 'BL1', name: 'Bundesliga', icon: 'https://crests.football-data.org/BL1.png' },
    { id: 'FL1', name: 'Ligue 1', icon: 'https://crests.football-data.org/FL1.png' },
    { id: 'ELC', name: 'Championship', icon: 'https://crests.football-data.org/ELC.png' },
    { id: 'DED', name: 'Eredivisie', icon: 'https://i.logos-download.com/114179/30713-s1280-2393da2764c605d0b728b1552d825b98.avif/Eredivisie_Logo_2025-s1280.avif' },
    { id: 'PPL', name: 'Primeira Liga', icon: 'https://crests.football-data.org/PPL.png' },
    { id: 'BSA', name: 'Brasileirao', icon: 'https://i.logos-download.com/114216/31028-s1280-9cc3f76b95e6105e2872252ef695dfa1.avif/Brasileir%C3%A3o_Logo_2024_Betano-s1280.avif' },
];

async function fetchFixtures(leagueId: string) {
    const res = await fetch(`/api/fixtures?leagueId=${leagueId}`);
    if (!res.ok) throw new Error('Failed to fetch fixtures');
    const json = await res.json();
    return json.data as Match[];
}

export default function DashboardFixtures() {
    const { language } = useLanguage();
    const t = language === "th" ? translationsTh : translationsEn;
    const [selectedLeague, setSelectedLeague] = useState(LEAGUES[0].id);
    const [page, setPage] = useState(0);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
    const [showChat, setShowChat] = useState(false);

    const [predictions, setPredictions] = useState<Record<string, { home: number; away: number }>>({});
    const [predHome, setPredHome] = useState(2);
    const [predAway, setPredAway] = useState(1);
    const [predStatus, setPredStatus] = useState<string | null>(null);

    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {
                const stored = localStorage.getItem('match_predictions');
                if (stored) {
                    setPredictions(JSON.parse(stored));
                }
            } catch {
                // ignore
            }
        }

        fetch('/api/predictions')
            .then(res => res.json())
            .then(data => {
                if (data.data && Array.isArray(data.data)) {
                    setPredictions(prev => {
                        const merged = { ...prev };
                        data.data.forEach((p: any) => {
                            if (p.fixtureId) {
                                merged[p.fixtureId] = {
                                    home: p.predictedHome,
                                    away: p.predictedAway
                                };
                            }
                        });
                        return merged;
                    });
                }
            })
            .catch(() => {});
    }, []);

    const { data: fixtures, isLoading, isError, refetch } = useQuery({
        queryKey: ['fixtures', selectedLeague],
        queryFn: () => fetchFixtures(selectedLeague),
    });

    const { data: standingsData } = useQuery({
        queryKey: ['standings-crests', selectedLeague],
        queryFn: async () => {
            const res = await fetch(`/api/standings?league=${selectedLeague}`);
            if (!res.ok) return [];
            const json = await res.json();
            return json?.data?.standings?.[0]?.table ?? [];
        },
    });

    const crestMap = useMemo(() => {
        const map = new Map<string, string>();
        (standingsData || []).forEach((row: any) => {
            const crest = row?.team?.crest;
            const name = row?.team?.name;
            const shortName = row?.team?.shortName;
            if (name && crest) map.set(name.toLowerCase(), crest);
            if (shortName && crest) map.set(shortName.toLowerCase(), crest);
        });
        return map;
    }, [standingsData]);

    const selectedLeagueData = LEAGUES.find((l) => l.id === selectedLeague) || LEAGUES[0];
    const standingsByTeam = useMemo(() => {
        const map = new Map<string, any>();
        (standingsData || []).forEach((row: any) => {
            if (row?.team?.name) map.set(String(row.team.name).toLowerCase(), row);
            if (row?.team?.shortName) map.set(String(row.team.shortName).toLowerCase(), row);
        });
        return map;
    }, [standingsData]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const pageSize = 3;
    const paginatedFixtures = fixtures?.slice(page * pageSize, (page + 1) * pageSize);
    const totalPages = Math.ceil((fixtures?.length || 0) / pageSize);

    const selectedMatchContext = useMemo(() => {
        if (!selectedMatch || !fixtures) return null;
        const homeStanding = standingsByTeam.get(selectedMatch.homeTeam.toLowerCase());
        const awayStanding = standingsByTeam.get(selectedMatch.awayTeam.toLowerCase());
        return { homeStanding, awayStanding };
    }, [selectedMatch, fixtures, standingsByTeam]);

    const handleSelectMatch = (match: Match) => {
        setSelectedMatch(match);
        setShowChat(false);
        setPredStatus(null);
        if (predictions[match.id]) {
            setPredHome(predictions[match.id].home);
            setPredAway(predictions[match.id].away);
        } else {
            setPredHome(2);
            setPredAway(1);
        }
    };

    const handleSavePrediction = async () => {
        if (!selectedMatch) return;

        const matchId = selectedMatch.id;
        const newPred = { home: predHome, away: predAway };
        const updated = { ...predictions, [matchId]: newPred };
        setPredictions(updated);

        if (typeof window !== 'undefined') {
            try {
                localStorage.setItem('match_predictions', JSON.stringify(updated));
                const rawStats = localStorage.getItem('user_stats_gamification');
                const currentStats = rawStats ? JSON.parse(rawStats) : { totalPlayed: 0, totalWins: 0, streak: 0, xp: 0 };
                currentStats.xp = (currentStats.xp || 0) + 25;
                localStorage.setItem('user_stats_gamification', JSON.stringify(currentStats));
            } catch {
                // ignore
            }
        }

        try {
            await fetch('/api/predictions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fixtureId: matchId,
                    homeScore: predHome,
                    awayScore: predAway
                })
            });
        } catch {
            // offline fallback persisted
        }

        setPredStatus(`Prediction saved (${predHome} - ${predAway}). +25 XP awarded.`);
    };

    return (
        <section className="bg-slate-900 border border-slate-800 rounded-lg shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <CalendarDaysIcon className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                        <h2 className="text-lg font-bold text-white leading-tight">{t.dashboard.fixtures.upcoming}</h2>
                        <p className="text-xs text-slate-400 mt-0.5">{t.dashboard.fixtures.subtitle}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative" ref={dropdownRef}>
                        <button
                            type="button"
                            onClick={() => setIsDropdownOpen((prev) => !prev)}
                            className="flex items-center gap-2 bg-slate-950 border border-slate-700 text-slate-100 text-xs font-semibold rounded-md px-3 py-2 min-h-[38px] hover:border-slate-600 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                            <img src={selectedLeagueData.icon} alt="" className="w-4 h-4 object-contain" />
                            <span>{selectedLeagueData.name}</span>
                            <ChevronDownIcon className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
                        </button>

                        {isDropdownOpen && (
                            <div className="absolute right-0 mt-1.5 w-56 rounded-lg border border-slate-700 bg-slate-900 shadow-md z-50 py-1 max-h-72 overflow-y-auto">
                                {LEAGUES.map((league) => (
                                    <button
                                        type="button"
                                        key={league.id}
                                        onClick={() => {
                                            setSelectedLeague(league.id);
                                            setPage(0);
                                            setIsDropdownOpen(false);
                                        }}
                                        className={`w-full px-3.5 py-2 text-left text-xs font-medium flex items-center gap-2.5 hover:bg-slate-800 cursor-pointer ${
                                            selectedLeague === league.id ? "bg-emerald-500/10 text-emerald-400 font-semibold" : "text-slate-300"
                                        }`}
                                    >
                                        <img src={league.icon} alt="" className="w-4 h-4 object-contain" />
                                        <span>{league.name}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex gap-1">
                        <button
                            type="button"
                            disabled={page === 0}
                            onClick={() => setPage(p => p - 1)}
                            aria-label="Previous fixtures"
                            className="w-9 h-9 rounded-md bg-slate-950 hover:bg-slate-800 disabled:opacity-30 transition-colors border border-slate-800 text-slate-300 inline-flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                        >
                            <ChevronLeftIcon className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            disabled={page >= totalPages - 1}
                            onClick={() => setPage(p => p + 1)}
                            aria-label="Next fixtures"
                            className="w-9 h-9 rounded-md bg-slate-950 hover:bg-slate-800 disabled:opacity-30 transition-colors border border-slate-800 text-slate-300 inline-flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                        >
                            <ChevronRightIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="p-5">
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-44 bg-slate-950/60 animate-pulse rounded-lg" />
                        ))}
                    </div>
                ) : isError ? (
                    <div className="py-10 text-center space-y-3">
                        <p className="text-sm text-rose-400">Could not load upcoming fixtures.</p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
                        >
                            Retry
                        </button>
                    </div>
                ) : paginatedFixtures?.length === 0 ? (
                    <div className="py-12 text-center">
                        <p className="text-slate-400 text-sm">{t.dashboard.fixtures.no_matches}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {paginatedFixtures?.map((match) => {
                            const hasPrediction = Boolean(predictions[match.id]);
                            const matchDate = new Date(match.matchDate || match.kickoff || '');
                            return (
                                <div
                                    key={match.id}
                                    className="bg-slate-950/70 p-4 rounded-lg flex flex-col justify-between gap-4"
                                >
                                    <div>
                                        <div className="flex justify-between items-center mb-3.5">
                                            <span
                                                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                                    match.status === 'LIVE'
                                                        ? 'bg-rose-500/15 text-rose-400 animate-soft-pulse'
                                                        : 'bg-slate-800 text-slate-400'
                                                }`}
                                            >
                                                {match.status === 'scheduled' ? t.dashboard.fixtures.scheduled : match.status}
                                            </span>
                                            <div className="text-right">
                                                <div className="text-xs font-semibold text-white tabular-nums">
                                                    {matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                                <div className="text-xs text-slate-400">
                                                    {matchDate.toLocaleDateString(language === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short' })}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2.5">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <img
                                                    src={crestMap.get(match.homeTeam.toLowerCase()) || (match.homeTeamId ? `https://crests.football-data.org/${match.homeTeamId}.png` : `https://ui-avatars.com/api/?name=${match.homeTeam}&background=1e293b&color=34d399&font-size=0.5&bold=true`)}
                                                    alt=""
                                                    className="w-5 h-5 object-contain shrink-0"
                                                    onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${match.homeTeam.substring(0, 1)}&background=1e293b&color=34d399`; }}
                                                />
                                                <span className="font-semibold text-white text-sm truncate">{match.homeTeam}</span>
                                            </div>
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <img
                                                    src={crestMap.get(match.awayTeam.toLowerCase()) || (match.awayTeamId ? `https://crests.football-data.org/${match.awayTeamId}.png` : `https://ui-avatars.com/api/?name=${match.awayTeam}&background=1e293b&color=34d399&font-size=0.5&bold=true`)}
                                                    alt=""
                                                    className="w-5 h-5 object-contain shrink-0"
                                                    onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${match.awayTeam.substring(0, 1)}&background=1e293b&color=34d399`; }}
                                                />
                                                <span className="font-semibold text-white text-sm truncate">{match.awayTeam}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-slate-800 space-y-2">
                                        {hasPrediction && (
                                            <div className="py-1 px-2.5 rounded bg-emerald-500/10 text-emerald-400 text-xs font-medium flex items-center justify-between">
                                                <span>Your pick</span>
                                                <span className="font-bold text-white tabular-nums">
                                                    {predictions[match.id].home} - {predictions[match.id].away}
                                                </span>
                                            </div>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => handleSelectMatch(match)}
                                            className="w-full min-h-[38px] py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-md transition-colors cursor-pointer"
                                        >
                                            {t.dashboard.fixtures.view_match}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Match Detail & Predictor Modal */}
            {selectedMatch && selectedMatchContext && (
                <div
                    className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto"
                    onClick={() => setSelectedMatch(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="w-full max-w-2xl rounded-xl border border-slate-800 bg-slate-900 shadow-md overflow-hidden my-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6 border-b border-slate-800">
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-xs font-semibold text-emerald-400">
                                    {selectedLeagueData.name} — {new Date(selectedMatch.matchDate || selectedMatch.kickoff || '').toLocaleString(language === 'th' ? 'th-TH' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setSelectedMatch(null)}
                                    aria-label="Close match details"
                                    className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                                >
                                    <XMarkIcon className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                                <div className="text-center">
                                    <img
                                        src={crestMap.get(selectedMatch.homeTeam.toLowerCase()) || `https://ui-avatars.com/api/?name=${selectedMatch.homeTeam}&background=1e293b&color=34d399&font-size=0.5&bold=true`}
                                        alt=""
                                        className="w-12 h-12 mx-auto object-contain"
                                    />
                                    <p className="mt-2 text-base md:text-lg font-bold text-white leading-tight">{selectedMatch.homeTeam}</p>
                                </div>
                                <div className="text-sm font-bold text-slate-500">VS</div>
                                <div className="text-center">
                                    <img
                                        src={crestMap.get(selectedMatch.awayTeam.toLowerCase()) || `https://ui-avatars.com/api/?name=${selectedMatch.awayTeam}&background=1e293b&color=34d399&font-size=0.5&bold=true`}
                                        alt=""
                                        className="w-12 h-12 mx-auto object-contain"
                                    />
                                    <p className="mt-2 text-base md:text-lg font-bold text-white leading-tight">{selectedMatch.awayTeam}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 space-y-5">
                            {/* Match Predictor */}
                            <div className="p-4 rounded-lg bg-slate-950/70">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-sm font-semibold text-white">Score Predictor</h4>
                                    <span className="text-xs font-medium text-emerald-400">+25 XP</span>
                                </div>

                                <div className="flex items-center justify-center gap-4">
                                    <div className="text-center">
                                        <span className="text-xs text-slate-400 block mb-1.5 truncate max-w-[110px]">{selectedMatch.homeTeam}</span>
                                        <input
                                            type="number"
                                            min={0}
                                            max={20}
                                            value={predHome}
                                            onChange={(e) => setPredHome(Math.max(0, parseInt(e.target.value) || 0))}
                                            className="w-16 h-10 text-center text-lg font-bold bg-slate-900 border border-slate-700 rounded-md text-white focus:outline-none focus:border-emerald-500 tabular-nums"
                                        />
                                    </div>

                                    <span className="text-lg font-bold text-slate-500 mt-5">:</span>

                                    <div className="text-center">
                                        <span className="text-xs text-slate-400 block mb-1.5 truncate max-w-[110px]">{selectedMatch.awayTeam}</span>
                                        <input
                                            type="number"
                                            min={0}
                                            max={20}
                                            value={predAway}
                                            onChange={(e) => setPredAway(Math.max(0, parseInt(e.target.value) || 0))}
                                            className="w-16 h-10 text-center text-lg font-bold bg-slate-900 border border-slate-700 rounded-md text-white focus:outline-none focus:border-emerald-500 tabular-nums"
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleSavePrediction}
                                        className="mt-5 px-4 min-h-[40px] bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-md transition-colors cursor-pointer"
                                    >
                                        Save Pick
                                    </button>
                                </div>

                                {predStatus && (
                                    <p className="text-center text-xs font-medium text-emerald-400 mt-3">
                                        {predStatus}
                                    </p>
                                )}
                            </div>

                            {/* Live Match Chat Toggle */}
                            <div>
                                <button
                                    type="button"
                                    onClick={() => setShowChat(!showChat)}
                                    className="w-full min-h-[42px] py-2.5 px-4 rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                >
                                    <ChatBubbleLeftRightIcon className="w-4 h-4 text-emerald-400" />
                                    {showChat ? "Hide Match Chat" : "Open Live Match Chat"}
                                </button>
                                {showChat && (
                                    <div className="mt-4">
                                        <LiveMatchThread fixtureId={selectedMatch.id} />
                                    </div>
                                )}
                            </div>

                            {/* Standings Comparison */}
                            <div>
                                <p className="text-xs font-semibold text-slate-400 mb-2.5">
                                    {language === "th" ? "เปรียบเทียบอันดับในลีก" : "League Standing Comparison"}
                                </p>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-lg bg-slate-950/70 p-4 space-y-2">
                                        <p className="text-slate-200 font-semibold text-xs truncate">{selectedMatch.homeTeam}</p>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-400">{language === "th" ? "อันดับ" : "Position"}</span>
                                            <span className="font-bold text-white tabular-nums">{selectedMatchContext.homeStanding?.position ?? "-"}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-400">{language === "th" ? "แต้ม" : "Points"}</span>
                                            <span className="font-bold text-emerald-400 tabular-nums">{selectedMatchContext.homeStanding?.points ?? "-"}</span>
                                        </div>
                                    </div>

                                    <div className="rounded-lg bg-slate-950/70 p-4 space-y-2">
                                        <p className="text-slate-200 font-semibold text-xs truncate">{selectedMatch.awayTeam}</p>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-400">{language === "th" ? "อันดับ" : "Position"}</span>
                                            <span className="font-bold text-white tabular-nums">{selectedMatchContext.awayStanding?.position ?? "-"}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-400">{language === "th" ? "แต้ม" : "Points"}</span>
                                            <span className="font-bold text-emerald-400 tabular-nums">{selectedMatchContext.awayStanding?.points ?? "-"}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
