"use client";

import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { 
  MagnifyingGlassIcon, 
  TrophyIcon, 
  HeartIcon, 
  XMarkIcon, 
  CheckCircleIcon,
  InformationCircleIcon,
  PuzzlePieceIcon,
  ChevronLeftIcon
} from "@heroicons/react/24/solid";
import { motion, AnimatePresence } from "framer-motion";

interface GridCell {
  type: string;
  label: string;
}

interface Game {
  id: string;
  rows: GridCell[];
  cols: GridCell[];
}

interface SearchPlayer {
  id: string;
  name: string;
  team: string;
  position: string;
  image_url?: string;
}

export default function TicTacToePage() {
  const router = useRouter();
  const { data: game, isLoading } = useQuery<Game>({
    queryKey: ["tictactoe"],
    queryFn: async () => {
      const res = await fetch("/api/minigames/tictactoe");
      if (!res.ok) throw new Error("No game");
      return (await res.json()).data;
    },
  });

  const [gridState, setGridState] = useState<
    Record<string, { correct: boolean; player?: string }>
  >({});
  const [selectedCell, setSelectedCell] = useState<{
    r: number;
    c: number;
  } | null>(null);
  const [lives, setLives] = useState(9);

  const gameOver = lives <= 0;
  const isComplete = Boolean(
    game &&
      game.rows.length * game.cols.length ===
        Object.keys(gridState).filter((k) => gridState[k].correct).length
  );

  const recordGridStats = (won: boolean) => {
    try {
      const existing = JSON.parse(localStorage.getItem("user_stats_gamification") || "{}");
      const currentWins = (existing.totalWins || 0) + (won ? 1 : 0);
      const currentPlayed = (existing.totalPlayed || 0) + 1;
      const currentStreak = won ? (existing.streak || 0) + 1 : 0;
      const currentXp = (existing.xp || 0) + (won ? 50 : 10);

      localStorage.setItem(
        "user_stats_gamification",
        JSON.stringify({
          ...existing,
          totalWins: currentWins,
          totalPlayed: currentPlayed,
          streak: currentStreak,
          xp: currentXp,
          winRate: Math.round((currentWins / currentPlayed) * 100),
          lastPlayedGame: "TIC_TAC_TOE",
        })
      );
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (isComplete) {
      recordGridStats(true);
    } else if (gameOver) {
      recordGridStats(false);
    }
  }, [isComplete, gameOver]);

  if (isLoading)
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="text-emerald-400 font-brand font-black animate-pulse text-2xl uppercase tracking-[0.4em]">
          INITIALIZING TACTICAL GRID...
        </div>
      </div>
    );

  if (!game)
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 p-8 rounded-lg border border-slate-800 text-center">
          <InformationCircleIcon className="w-16 h-16 text-slate-500 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4 font-brand">
            GRID CALIBRATING
          </h2>
          <p className="text-slate-400 font-medium mb-8">
            Tactical grid matrix is refreshing for the next round.
          </p>
          <button
            onClick={() => router.push("/minigames")}
            className="w-full py-4 btn-primary-green justify-center uppercase tracking-widest text-xs font-black"
          >
            Return to Arena
          </button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800 px-4 py-3.5 mb-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push("/minigames")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold transition-colors border border-slate-800 text-xs cursor-pointer"
          >
            <ChevronLeftIcon className="w-4 h-4 text-emerald-400" />
            <span>All Minigames</span>
          </button>
          <span className="font-brand font-extrabold text-white text-base tracking-tight">
            IMMACULATE <span className="text-emerald-400">GRID</span>
          </span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4">
        {/* Header Summary */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8 pb-6 border-b border-white/10">
          <div className="text-center md:text-left">
            <div className="flex items-center gap-3 mb-1.5 justify-center md:justify-start">
              <div className="p-2 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                <PuzzlePieceIcon className="w-6 h-6" />
              </div>
              <h1 className="text-3xl md:text-4xl font-black font-brand text-white tracking-tight leading-none">
                TACTICAL 3×3 GRID
              </h1>
            </div>
            <p className="text-white/60 text-sm font-medium">Select a cell and pick a player matching both row and column criteria.</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="glass-panel-dark px-4 py-2 rounded-lg border border-white/10 flex items-center gap-3">
              <HeartIcon className={clsx("w-5 h-5", lives <= 3 ? "text-rose-500 animate-pulse" : "text-emerald-400")} />
              <div>
                <div className="text-lg font-black text-white tabular-nums font-brand leading-none">{lives}</div>
                <div className="text-[9px] font-bold text-white/40 uppercase tracking-widest mt-0.5">Lives</div>
              </div>
            </div>
            <div className="glass-panel-dark px-4 py-2 rounded-lg border border-white/10 flex items-center gap-3">
              <CheckCircleIcon className="w-5 h-5 text-emerald-400" />
              <div>
                <div className="text-lg font-black text-emerald-400 tabular-nums font-brand leading-none">
                  {Object.keys(gridState).filter((k) => gridState[k].correct).length}<span className="text-white/30 text-xs">/9</span>
                </div>
                <div className="text-[9px] font-bold text-white/40 uppercase tracking-widest mt-0.5">Cleared</div>
              </div>
            </div>
          </div>
        </div>

        {/* Victory/Defeat Banner */}
        <AnimatePresence>
          {isComplete && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel-dark rounded-xl p-6 mb-8 text-center border border-emerald-500/40 bg-emerald-500/10 shadow-lg"
            >
              <TrophyIcon className="w-12 h-12 text-emerald-400 mx-auto mb-2 drop-shadow-md" />
              <div className="text-2xl font-black text-white mb-1 uppercase font-brand tracking-tight">MASTER GRID CLEARED!</div>
              <p className="text-emerald-300 font-bold text-sm mb-4">You solved all 9 tactical intersections. Tactical Genius +50 XP!</p>
              <button
                onClick={() => router.push("/minigames")}
                className="btn-primary-green mx-auto px-6 py-2.5 text-xs uppercase tracking-widest font-black rounded-lg"
              >
                Back to Arena
              </button>
            </motion.div>
          )}

          {gameOver && !isComplete && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel-dark rounded-xl p-6 mb-8 text-center border border-rose-500/40 bg-rose-500/10 shadow-lg"
            >
              <XMarkIcon className="w-12 h-12 text-rose-400 mx-auto mb-2" />
              <div className="text-2xl font-black text-white mb-1 uppercase font-brand tracking-tight">MISSION FAILED</div>
              <p className="text-rose-300 font-bold text-sm mb-4">Out of lives! Reset the board to retry.</p>
              <button
                onClick={() => {
                  setLives(9);
                  setGridState({});
                }}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-black uppercase tracking-widest text-xs transition shadow-md"
              >
                Reset Grid
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 4x4 Table: Header Column & Rows */}
        <div className="bg-slate-900 rounded-lg p-4 md:p-6 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="relative grid grid-cols-4 gap-2.5 md:gap-3">
            {/* Top-Left Empty Corner */}
            <div className="aspect-square flex items-center justify-center rounded-lg bg-white/5 border border-white/5">
              <span className="font-brand font-black text-xs text-white/30 uppercase tracking-widest">TACTICS</span>
            </div>

            {/* Column Headers */}
            {game.cols.map((col, i) => (
              <div
                key={`col-${i}`}
                className="flex flex-col items-center justify-center bg-slate-900/90 rounded-lg p-2 md:p-3 text-center aspect-square border border-emerald-500/20 shadow-sm"
              >
                <span className="text-[9px] font-black text-emerald-400 mb-1 tracking-widest uppercase">
                  {col.type}
                </span>
                <span className="text-xs md:text-sm font-black text-white uppercase leading-tight line-clamp-2">
                  {col.label}
                </span>
              </div>
            ))}

            {/* Grid Rows */}
            {game.rows.map((row, r) => (
              <React.Fragment key={`row-${r}`}>
                {/* Row Header */}
                <div className="flex flex-col items-center justify-center bg-slate-900/90 rounded-lg p-2 md:p-3 text-center aspect-square border border-emerald-500/20 shadow-sm">
                  <span className="text-[9px] font-black text-emerald-400 mb-1 tracking-widest uppercase">
                    {row.type}
                  </span>
                  <span className="text-xs md:text-sm font-black text-white uppercase leading-tight line-clamp-2">
                    {row.label}
                  </span>
                </div>

                {/* 3 Interactive Cells */}
                {[0, 1, 2].map((c) => {
                  const key = `${r}-${c}`;
                  const state = gridState[key];
                  const isSelected = selectedCell?.r === r && selectedCell?.c === c;

                  return (
                    <motion.div
                      key={`cell-${r}-${c}`}
                      whileHover={!state?.correct && !gameOver ? { scale: 1.02 } : {}}
                      whileTap={!state?.correct && !gameOver ? { scale: 0.98 } : {}}
                      onClick={() =>
                        !state?.correct &&
                        !gameOver &&
                        !isComplete &&
                        setSelectedCell({ r, c })
                      }
                      className={clsx(
                        "relative rounded-lg border flex items-center justify-center cursor-pointer transition-all duration-200 aspect-square overflow-hidden shadow-sm p-2 text-center",
                        state?.correct
                          ? "bg-emerald-500/15 border-emerald-400/80 text-white"
                          : isSelected
                          ? "border-emerald-400 bg-white/10 ring-2 ring-emerald-500/30"
                          : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                      )}
                    >
                      {state?.correct ? (
                        <div className="flex flex-col items-center justify-center gap-1">
                          <CheckCircleIcon className="w-5 h-5 text-emerald-400" />
                          <span className="font-black text-[11px] md:text-xs text-emerald-300 uppercase line-clamp-2 leading-tight">
                            {state.player}
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center opacity-40 hover:opacity-100 transition-opacity">
                          <span className="text-2xl text-white/40">+</span>
                          <span className="text-[9px] font-bold text-white/50 uppercase tracking-widest hidden md:block">Select</span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Player Search Modal */}
      <AnimatePresence>
        {selectedCell && (
          <PlayerSearchModal
            gameId={game.id}
            cell={selectedCell}
            rowLabel={game.rows[selectedCell.r].label}
            colLabel={game.cols[selectedCell.c].label}
            onClose={() => setSelectedCell(null)}
            onSuccess={(player: string) => {
              setGridState((prev) => ({
                ...prev,
                [`${selectedCell.r}-${selectedCell.c}`]: {
                  correct: true,
                  player,
                },
              }));
              setSelectedCell(null);
            }}
            onFail={() => {
              setLives((l) => Math.max(0, l - 1));
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface PlayerSearchModalProps {
  gameId: string;
  cell: { r: number; c: number };
  rowLabel: string;
  colLabel: string;
  onClose: () => void;
  onSuccess: (player: string) => void;
  onFail: () => void;
}

function PlayerSearchModal({
  gameId,
  cell,
  rowLabel,
  colLabel,
  onClose,
  onSuccess,
  onFail,
}: PlayerSearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchPlayer[]>([]);
  const [searching, setSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    const timeout = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/players/search?q=${encodeURIComponent(query)}`);
        const json = await res.json();
        setResults(json.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  const submitGuess = async (player: SearchPlayer) => {
    setErrorMessage("");
    try {
      const res = await fetch("/api/minigames/tictactoe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          row: cell.r,
          col: cell.c,
          playerName: player.name,
          playerId: player.name,
        }),
      });
      const json = await res.json();

      if (json.correct) {
        onSuccess(player.name);
      } else {
        setErrorMessage(json.message || `${player.name} did not match both ${rowLabel} and ${colLabel}.`);
        onFail();
      }
    } catch (error) {
      setErrorMessage("Error verifying player guess");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 15 }}
        className="w-full max-w-lg glass-panel-dark rounded-xl border border-white/10 shadow-xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div>
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block mb-0.5">
              TACTICAL INTERSECTION
            </span>
            <h2 className="text-lg font-black text-white font-brand uppercase tracking-tight">
              {rowLabel} <span className="text-emerald-400 mx-1">×</span> {colLabel}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-white/10 flex items-center gap-3 bg-white/5">
          <MagnifyingGlassIcon className="w-5 h-5 text-emerald-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search player (e.g. Pogba, Van Persie, Ramos)..."
            className="flex-1 bg-transparent outline-none text-white font-bold text-sm placeholder:text-white/30"
          />
          {searching && (
            <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          )}
        </div>

        {errorMessage && (
          <div className="px-5 py-2.5 bg-rose-500/15 border-b border-rose-500/20 text-rose-300 text-xs font-bold flex items-center gap-2">
            <span>❌</span> {errorMessage}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
          {results.map((player) => (
            <div
              key={player.name + player.team}
              onClick={() => submitGuess(player)}
              className="p-3 rounded-lg bg-white/5 hover:bg-emerald-600/90 hover:text-white cursor-pointer flex items-center justify-between border border-white/5 hover:border-emerald-400/50 transition-colors duration-150 group"
            >
              <div>
                <div className="font-bold text-white text-sm uppercase group-hover:text-white">
                  {player.name}
                </div>
                <div className="text-xs text-white/50 group-hover:text-white/80">
                  {player.team} • {player.position}
                </div>
              </div>
              <span className="text-xs font-black px-2.5 py-1 rounded-md bg-white/10 text-emerald-400 group-hover:bg-white group-hover:text-emerald-900 transition">
                Select
              </span>
            </div>
          ))}

          {!searching && query.length >= 2 && results.length === 0 && (
            <div className="p-8 text-center text-white/40 text-xs uppercase tracking-widest font-bold">
              No matching players in registry. Try another spelling.
            </div>
          )}

          {!searching && query.length < 2 && (
            <div className="p-8 text-center text-white/40 text-xs uppercase tracking-widest font-bold">
              Type at least 2 characters to search...
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
