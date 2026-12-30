"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { useLanguage } from "@/contexts/LanguageContext";
import translationsEn from "@/locales/en.json";
import translationsTh from "@/locales/th.json";

const LEAGUES = [
  {
    id: "PL",
    name: "Premier League",
    icon: "https://upload.wikimedia.org/wikipedia/en/f/f2/Premier_League_Logo.svg",
  },
  {
    id: "SA",
    name: "Serie A",
    icon: "https://upload.wikimedia.org/wikipedia/commons/c/c2/Serie_A.png",
  },
  {
    id: "PD",
    name: "La Liga",
    icon: "https://crests.football-data.org/PD.png",
  },
  {
    id: "BL1",
    name: "Bundesliga",
    icon: "https://crests.football-data.org/BL1.png",
  },
  {
    id: "FL1",
    name: "Ligue 1",
    icon: "https://crests.football-data.org/FL1.png",
  },
  {
    id: "ELC",
    name: "Championship",
    icon: "https://crests.football-data.org/ELC.png",
  },
  {
    id: "DED",
    name: "Eredivisie",
    icon: "https://i.logos-download.com/114179/30713-s1280-2393da2764c605d0b728b1552d825b98.avif/Eredivisie_Logo_2025-s1280.avif",
  },
  {
    id: "PPL",
    name: "Primeira Liga",
    icon: "https://crests.football-data.org/PPL.png",
  },
  {
    id: "BSA",
    name: "Brasileirão",
    icon: "https://i.logos-download.com/114216/31028-s1280-9cc3f76b95e6105e2872252ef695dfa1.avif/Brasileir%C3%A3o_Logo_2024_Betano-s1280.avif",
  },
];

export default function DashboardStandings() {
  const { language } = useLanguage();
  const t = language === "th" ? translationsTh : translationsEn;
  const [league, setLeague] = useState("PL");
  const [standings, setStandings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const visibleLeagues = LEAGUES.filter((l) => !["CL", "EC", "WC"].includes(l.id));
  const selectedLeague = visibleLeagues.find((l) => l.id === league) || visibleLeagues[0];

  const fetchStandings = async (leagueId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/standings?league=${leagueId}`);
      if (!res.ok) throw new Error("Unable to load league standings right now.");
      const json = await res.json();
      if (json.data?.standings?.[0]?.table) {
        setStandings(json.data.standings[0].table);
      } else {
        setStandings([]);
      }
    } catch {
      setError("Could not load standings. Please try again.");
      setStandings([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStandings(league);
  }, [league]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-lg shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white leading-tight">
            {t.dashboard.standings.title}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {t.dashboard.standings.season}
          </p>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2.5 bg-slate-950 border border-slate-700 text-slate-100 text-xs font-semibold rounded-md px-3 py-2 min-h-[38px] hover:border-slate-600 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <img src={selectedLeague.icon} alt="" className="w-4 h-4 object-contain" />
            <span className="min-w-[110px] text-left">{selectedLeague.name}</span>
            <ChevronDownIcon
              className={`w-4 h-4 text-slate-400 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
            />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-60 bg-slate-900 border border-slate-700 rounded-lg shadow-md z-50 py-1 max-h-80 overflow-y-auto">
              {visibleLeagues.map((l) => (
                <button
                  type="button"
                  key={l.id}
                  onClick={() => {
                    setLeague(l.id);
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium transition-colors hover:bg-slate-800 cursor-pointer ${
                    league === l.id ? "bg-emerald-500/10 text-emerald-400 font-semibold" : "text-slate-300"
                  }`}
                >
                  <img src={l.icon} alt="" className="w-4 h-4 object-contain" />
                  <span>{l.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="h-5 bg-slate-800 rounded w-8" />
                <div className="h-5 bg-slate-800 rounded flex-1" />
                <div className="h-5 bg-slate-800 rounded w-20" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-rose-400">{error}</p>
            <button
              type="button"
              onClick={() => fetchStandings(league)}
              className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <table className="w-full text-sm border-collapse">
            <thead className="text-xs text-slate-400 font-semibold bg-slate-950/60 border-b border-slate-800">
              <tr>
                <th className="px-4 py-3 text-center w-12">
                  {t.dashboard.standings.columns.position}
                </th>
                <th className="px-4 py-3 text-left">
                  {t.dashboard.standings.columns.club}
                </th>
                <th className="px-3 py-3 text-right">
                  {t.dashboard.standings.columns.played}
                </th>
                <th className="px-3 py-3 text-right">
                  {t.dashboard.standings.columns.won}
                </th>
                <th className="px-3 py-3 text-right">
                  {t.dashboard.standings.columns.drawn}
                </th>
                <th className="px-3 py-3 text-right">
                  {t.dashboard.standings.columns.lost}
                </th>
                <th className="px-3 py-3 text-right">
                  {t.dashboard.standings.columns.goal_difference}
                </th>
                <th className="px-4 py-3 text-right">
                  {t.dashboard.standings.columns.points}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {standings.length > 0 ? (
                standings.map((team: any) => (
                  <tr
                    key={team.team.id}
                    className="hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-2.5 text-center">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-bold tabular-nums ${
                          team.position <= 4
                            ? "bg-emerald-500/15 text-emerald-400"
                            : team.position >= 18
                              ? "bg-rose-500/15 text-rose-400"
                              : "text-slate-400"
                        }`}
                      >
                        {team.position}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-left">
                      <div className="flex items-center gap-2.5">
                        {team.team.crest && (
                          <img
                            src={team.team.crest}
                            alt=""
                            className="w-5 h-5 object-contain shrink-0"
                          />
                        )}
                        <span className="font-medium text-slate-100 truncate max-w-[160px]">
                          {team.team.shortName || team.team.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums">
                      {team.playedGames}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums">
                      {team.won}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums">
                      {team.draw}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-400 tabular-nums">
                      {team.lost}
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium text-slate-300 tabular-nums">
                      {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-emerald-400 tabular-nums">
                      {team.points}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-slate-400 text-sm">
                    {t.dashboard.standings.empty}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
