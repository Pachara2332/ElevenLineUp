"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { 
  ChevronLeftIcon, 
  SparklesIcon, 
  TrophyIcon, 
  XMarkIcon,
  CheckCircleIcon,
  InformationCircleIcon 
} from "@heroicons/react/24/solid";
import { motion, AnimatePresence } from "framer-motion";

interface Player {
  name: string;
  position: string;
  x: number;
  y: number;
  is_masked: boolean;
  image_url?: string;
}

interface Game {
  id: string;
  team: { name: string; logo: string };
  season: string;
  formation: string;
  lineup: Player[];
}

export default function MissingXIPage() {
  const router = useRouter();
  const { data: game, isLoading } = useQuery<Game>({
    queryKey: ["missing-xi"],
    queryFn: async () => {
      const res = await fetch("/api/minigames/missing-xi");
      if (!res.ok) throw new Error("No game");
      return (await res.json()).data;
    },
  });

  const [revealedPlayers, setRevealedPlayers] = useState<
    Record<number, { name: string }>
  >({});
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  const [guessInput, setGuessInput] = useState("");
  const [feedback, setFeedback] = useState<{ message: string; isError: boolean } | null>(null);

  const recordStats = () => {
    try {
      const existing = JSON.parse(localStorage.getItem("user_stats_gamification") || "{}");
      const currentWins = (existing.totalWins || 0) + 1;
      const currentPlayed = (existing.totalPlayed || 0) + 1;
      const currentStreak = (existing.streak || 0) + 1;
      const currentXp = (existing.xp || 0) + 50;

      localStorage.setItem(
        "user_stats_gamification",
        JSON.stringify({
          ...existing,
          totalWins: currentWins,
          totalPlayed: currentPlayed,
          streak: currentStreak,
          xp: currentXp,
          winRate: Math.round((currentWins / currentPlayed) * 100),
          lastPlayedGame: "MISSING_XI",
        })
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleGuessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim() || selectedSlotIndex === null) return;

    try {
      const res = await fetch("/api/minigames/missing-xi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotIndex: selectedSlotIndex,
          guess: guessInput.trim(),
        }),
      });
      const data = await res.json();

      if (data.correct) {
        setRevealedPlayers((prev) => {
          const updated = {
            ...prev,
            [data.slotIndex !== undefined ? data.slotIndex : selectedSlotIndex]: { name: data.real_name },
          };
          if (Object.keys(updated).length >= 3) {
            recordStats();
          }
          return updated;
        });
        setFeedback({ message: `Correct! ${data.real_name} verified!`, isError: false });
        setGuessInput("");
        setTimeout(() => {
          setSelectedSlotIndex(null);
          setFeedback(null);
        }, 1200);
      } else {
        setFeedback({ message: data.message || "Incorrect! Try another player name.", isError: true });
      }
    } catch (err) {
      setFeedback({ message: "Verification error. Please retry.", isError: true });
    }
  };

  if (isLoading)
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="text-emerald-400 font-brand font-black animate-pulse text-2xl uppercase tracking-[0.4em]">
          RECONSTRUCTING HISTORIC MATCH...
        </div>
      </div>
    );

  if (!game)
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 p-8 rounded-lg border border-slate-800 text-center">
          <InformationCircleIcon className="w-16 h-16 text-slate-500 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4 font-brand">
            NO LINEUP RECON TODAY
          </h2>
          <button
            onClick={() => router.push("/minigames")}
            className="w-full py-4 btn-primary-green justify-center uppercase tracking-widest text-xs font-black"
          >
            Return to Arena
          </button>
        </div>
      </div>
    );

  const totalMissing = game.lineup.filter((p) => p.is_masked).length;
  const totalRevealed = Object.keys(revealedPlayers).length;
  const isComplete = totalRevealed >= totalMissing;

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800 px-4 py-3.5 mb-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push("/minigames")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold transition-colors border border-slate-800 text-xs cursor-pointer"
          >
            <ChevronLeftIcon className="w-4 h-4 text-emerald-400" />
            <span>All Minigames</span>
          </button>
          <span className="font-brand font-extrabold text-white text-base tracking-tight">
            MISSING <span className="text-emerald-400">XI</span>
          </span>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4">
        {/* Info Card */}
        <div className="glass-panel-dark rounded-xl p-6 md:p-8 mb-8 border border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">
              <SparklesIcon className="w-4 h-4" /> Historic Champions Match
            </div>
            <h1 className="text-3xl md:text-4xl font-black font-brand text-white tracking-tight uppercase">
              {game.team.name}
            </h1>
            <p className="text-white/60 text-sm mt-0.5">{game.season} • Formation: {game.formation}</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-center px-5 py-2.5 rounded-lg bg-white/5 border border-white/10">
              <div className="text-2xl font-black text-emerald-400 font-brand">
                {totalRevealed}<span className="text-white/30 text-base">/{totalMissing}</span>
              </div>
              <div className="text-[10px] font-bold text-white/50 uppercase tracking-widest mt-0.5">Discovered</div>
            </div>

            {isComplete && (
              <div className="px-5 py-3 rounded-lg bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 font-black text-xs uppercase tracking-wider flex items-center gap-2">
                <TrophyIcon className="w-4 h-4 text-emerald-400" />
                <span>Squad Restored! +50 XP</span>
              </div>
            )}
          </div>
        </div>

        {/* Pitch Display */}
        <div className="bg-slate-900 rounded-lg p-4 md:p-8 border border-slate-800 shadow-sm relative flex justify-center">
          <div className="relative w-full aspect-[2/3] max-w-lg rounded-xl shadow-xl overflow-hidden border border-white/20">
            {/* Turf Gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-green-600 via-green-700 to-green-800" />
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 20px, rgba(0,0,0,0.15) 20px, rgba(0,0,0,0.15) 40px)`,
              }}
            />

            {/* Pitch Markings */}
            <div className="absolute inset-3 border-2 border-white/40 rounded-lg pointer-events-none" />
            <div className="absolute top-1/2 left-3 right-3 h-0.5 bg-white/40 pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 border-2 border-white/40 rounded-full pointer-events-none" />
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-48 h-24 border-2 border-white/40 border-t-0 rounded-b-lg pointer-events-none" />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-48 h-24 border-2 border-white/40 border-b-0 rounded-t-lg pointer-events-none" />

            {/* Players */}
            {game.lineup.map((player, idx) => {
              const isRevealed = !player.is_masked || revealedPlayers[idx];
              const isMissing = !isRevealed;
              const displayName = isRevealed ? (revealedPlayers[idx]?.name || player.name) : "?";

              return (
                <div
                  key={idx}
                  style={{
                    left: `${player.x}%`,
                    top: `${player.y}%`,
                  }}
                  onClick={() => isMissing && setSelectedSlotIndex(idx)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 transition-transform hover:scale-110"
                >
                  {isMissing ? (
                    <div className="w-11 h-11 md:w-12 md:h-12 rounded-full bg-amber-500 border-2 border-white shadow-md flex items-center justify-center">
                      <span className="font-black text-slate-950 text-base font-brand">?</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-slate-900 border-2 border-emerald-400 shadow-xl flex items-center justify-center text-white font-bold text-xs">
                        {displayName.charAt(0)}
                      </div>
                      <span className="mt-1 px-2 py-0.5 rounded bg-slate-900/90 text-[10px] font-bold text-white whitespace-nowrap shadow border border-white/10">
                        {displayName.split(" ").slice(-1)[0]}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Guess Modal */}
      <AnimatePresence>
        {selectedSlotIndex !== null && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-md glass-panel-dark rounded-xl border border-white/10 p-6 shadow-xl"
            >
              <div className="flex justify-between items-center mb-5">
                <div>
                  <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block">
                    TACTICAL POSITION: {game.lineup[selectedSlotIndex]?.position}
                  </span>
                  <h3 className="text-lg font-black text-white font-brand uppercase tracking-tight">
                    WHO STARTED IN THIS ROLE?
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setSelectedSlotIndex(null);
                    setFeedback(null);
                  }}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>

              {feedback && (
                <div
                  className={clsx(
                    "p-3 rounded-lg mb-4 text-xs font-bold flex items-center gap-2",
                    feedback.isError ? "bg-rose-500/15 text-rose-300 border border-rose-500/20" : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20"
                  )}
                >
                  {feedback.isError ? <span>❌</span> : <span>✅</span>}
                  <span>{feedback.message}</span>
                </div>
              )}

              <form onSubmit={handleGuessSubmit} className="space-y-4">
                <input
                  autoFocus
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  placeholder="Enter player surname (e.g. Ramos, Benzema)..."
                  className="w-full p-3.5 rounded-lg bg-white/5 border border-white/15 text-white font-bold text-sm placeholder:text-white/30 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlotIndex(null);
                      setFeedback(null);
                    }}
                    className="flex-1 py-2.5 rounded-md bg-white/5 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!guessInput.trim()}
                    className="flex-1 py-2.5 btn-primary-green justify-center text-xs uppercase tracking-widest font-black rounded-md disabled:opacity-40"
                  >
                    Confirm Intel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
