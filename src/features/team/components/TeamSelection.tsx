"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLineupStore } from "@/features/lineup/stores/useLineupStore";
import clsx from "clsx";
import { useQuery } from "@tanstack/react-query";
import { Team } from "@prisma/client";

export default function TeamSelection() {
  const router = useRouter();
  const { selectedTeamId, setSelectedTeamId, resetLineup } = useLineupStore();

  useEffect(() => {
    resetLineup();
  }, [resetLineup]);

  const [selectedLeague, setSelectedLeague] = useState("ALL");
  const [search, setSearch] = useState("");

  const leagues = [
    { name: "ALL", id: "" },
    { name: "Premier League", id: "GB1" },
    { name: "La Liga", id: "ES1" },
    { name: "Serie A", id: "IT1" },
    { name: "Bundesliga", id: "L1" },
    { name: "Ligue 1", id: "FR1" },
  ];

  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data: teams, isLoading, isError, refetch } = useQuery<Team[]>({
    queryKey: ["teams-search", debouncedSearch, selectedLeague],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("q", debouncedSearch);

      const league = leagues.find((l) => l.name === selectedLeague);
      if (league?.id) params.set("competition_id", league.id);

      const res = await fetch(`/api/teams/search?${params.toString()}`);
      if (!res.ok) {
        const fallbackRes = await fetch("/api/teams");
        if (fallbackRes.ok) {
          const fallbackJson = await fallbackRes.json();
          return fallbackJson.data;
        }
        throw new Error("Failed to load teams");
      }
      const json = await res.json();
      if ((!json.data || json.data.length === 0) && !debouncedSearch) {
        const fallbackRes = await fetch("/api/teams");
        if (fallbackRes.ok) {
          const fallbackJson = await fallbackRes.json();
          return fallbackJson.data;
        }
      }
      return json.data || [];
    },
    placeholderData: (prev) => prev,
  });

  const handleContinue = () => {
    if (selectedTeamId) {
      router.push(`/lineups/${selectedTeamId}`);
    }
  };

  if (isLoading && !teams) {
    return (
      <div className="w-full max-w-6xl mx-auto p-6 md:p-8 bg-slate-900 rounded-lg border border-slate-800 shadow-sm">
        <div className="h-9 w-56 bg-slate-800 rounded mx-auto mb-3 animate-pulse" />
        <div className="h-5 w-72 bg-slate-800/70 rounded mx-auto mb-8 animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="p-5 rounded-lg bg-slate-950/60 flex flex-col items-center justify-center gap-3 aspect-square animate-pulse">
              <div className="w-16 h-16 bg-slate-800 rounded-full" />
              <div className="w-24 h-4 bg-slate-800 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6 md:p-8 bg-slate-900 rounded-lg border border-slate-800 shadow-sm">
      <div className="text-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-1.5">
          Select Your Club
        </h1>
        <p className="text-slate-400 text-sm">
          Choose a club to load its squad and build your starting XI.
        </p>
      </div>

      <div className="flex justify-center mb-5">
        <input
          type="text"
          placeholder="Search club name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md input-dark"
        />
      </div>

      {/* League Tabs */}
      <div className="flex justify-center gap-2 mb-8 flex-wrap">
        {leagues.map((league) => (
          <button
            type="button"
            key={league.name}
            onClick={() => setSelectedLeague(league.name)}
            className={clsx(
              "px-3.5 py-2 min-h-[38px] rounded-md font-semibold transition-colors text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
              selectedLeague === league.name
                ? "bg-emerald-600 text-white"
                : "bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800",
            )}
          >
            {league.name}
          </button>
        ))}
      </div>

      {isError ? (
        <div className="py-12 text-center space-y-3">
          <p className="text-sm text-rose-400">Could not load clubs. Please try again.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : !teams || teams.length === 0 ? (
        <div className="py-12 text-center space-y-3 bg-slate-950/60 rounded-lg mb-8">
          <p className="text-sm text-slate-300 font-medium">No clubs matched your filter.</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedLeague("ALL");
            }}
            className="px-3.5 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-8">
          {teams.map((team) => {
            const isSelected = selectedTeamId === team.teamId;
            return (
              <button
                type="button"
                key={team.teamId}
                onClick={() => setSelectedTeamId(team.teamId)}
                onDoubleClick={() => {
                  setSelectedTeamId(team.teamId);
                  router.push(`/lineups/${team.teamId}`);
                }}
                className={clsx(
                  "p-5 rounded-lg border transition-colors flex flex-col items-center justify-center gap-3 aspect-square cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
                  isSelected
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-800/50",
                )}
              >
                <div className="w-16 h-16 flex items-center justify-center">
                  <img
                    src={team.logo}
                    alt={team.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span
                  className={clsx(
                    "font-semibold text-sm text-center line-clamp-1",
                    isSelected ? "text-emerald-400" : "text-slate-200",
                  )}
                >
                  {team.name}
                </span>
                {isSelected && (
                  <span className="text-xs font-medium text-emerald-400">
                    Selected
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleContinue}
          disabled={!selectedTeamId}
          className="btn-primary-green min-w-[220px] text-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          Continue to Pitch
        </button>
      </div>
    </div>
  );
}
