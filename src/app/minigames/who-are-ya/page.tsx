"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import {
  PhotoIcon,
  SparklesIcon,
  TicketIcon,
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon,
  ChevronLeftIcon,
  TrophyIcon,
} from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";

interface Game {
  id: string;
  blurredImage?: string;
  image_url?: string;
  playerName?: string;
  teamName?: string;
  hints?: {
    nationality: string;
    position: string;
    club: string;
    age: number;
  };
}

export default function WhoAreYaPage() {
  const router = useRouter();
  const { data: game, isLoading } = useQuery<Game>({
    queryKey: ["who-are-ya"],
    queryFn: async () => {
      const res = await fetch("/api/minigames/who-are-ya");
      if (!res.ok) throw new Error("No game");
      return (await res.json()).data;
    },
  });

  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [blurLevel, setBlurLevel] = useState(30);
  const [guessInput, setGuessInput] = useState("");
  const [feedback, setFeedback] = useState("");
  const [revealedHints, setRevealedHints] = useState<string[]>([]);

  const recordGameResult = (won: boolean) => {
    try {
      const existing = JSON.parse(localStorage.getItem("user_stats_gamification") || "{}");
      const currentWins = (existing.totalWins || 0) + (won ? 1 : 0);
      const currentPlayed = (existing.totalPlayed || 0) + 1;
      const currentStreak = won ? (existing.streak || 0) + 1 : 0;
      const currentXp = (existing.xp || 0) + (won ? 35 : 5);

      localStorage.setItem(
        "user_stats_gamification",
        JSON.stringify({
          ...existing,
          totalWins: currentWins,
          totalPlayed: currentPlayed,
          streak: currentStreak,
          xp: currentXp,
          winRate: Math.round((currentWins / currentPlayed) * 100),
          lastPlayedGame: "WHO_ARE_YA",
        })
      );
    } catch (e) {
      console.error("Local stats record error", e);
    }
  };

  const submitGuess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim()) return;

    const res = await fetch("/api/minigames/who-are-ya", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gameId: game?.id,
        guess: guessInput,
      }),
    });
    const json = await res.json();

    if (json.correct) {
      setSolved(true);
      setBlurLevel(0);
      setFeedback(`Target Decrypted: It is ${json.playerName || json.real_name}! (+35 XP)`);
      recordGameResult(true);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setFeedback("Target Mismatch. Sensors recalibrating...");
      setGuessInput("");
      setBlurLevel(Math.max(0, 30 - newAttempts * 3.5));

      // Reveal progressive hints
      if (game?.hints) {
        if (newAttempts >= 2 && !revealedHints.includes("Nationality")) {
          setRevealedHints((prev) => [...prev, `Nationality: ${game.hints!.nationality}`]);
        }
        if (newAttempts >= 4 && !revealedHints.includes("Position")) {
          setRevealedHints((prev) => [...prev, `Position: ${game.hints!.position}`]);
        }
        if (newAttempts >= 6 && !revealedHints.includes("Club")) {
          setRevealedHints((prev) => [...prev, `Current Club: ${game.hints!.club}`]);
        }
      }

      if (newAttempts >= 8) {
        setFeedback(`Out of Intel. Target was ${json.playerName || game?.playerName || "the mystery player"}.`);
        setBlurLevel(0);
        recordGameResult(false);
      }
    }
  };

  const imageUrl = game?.blurredImage || game?.image_url;

  if (isLoading)
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="text-emerald-400 font-brand font-black animate-pulse text-2xl uppercase tracking-[0.4em]">
          SCANNING RADAR INTEL...
        </div>
      </div>
    );

  if (!game)
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 p-8 rounded-lg border border-slate-800 text-center">
          <InformationCircleIcon className="w-16 h-16 text-slate-500 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4 font-brand">
            NO TARGET DATA TODAY
          </h2>
          <p className="text-slate-400 font-medium mb-8">
            The scouting database will recalibrate tomorrow at 00:00 UTC.
          </p>
          <button
            onClick={() => router.push("/minigames")}
            className="w-full py-4 btn-primary-green justify-center uppercase tracking-widest text-sm"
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
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push("/minigames")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold transition-colors border border-slate-800 text-xs cursor-pointer"
          >
            <ChevronLeftIcon className="w-4 h-4 text-emerald-400" />
            <span>All Minigames</span>
          </button>
          <span className="font-brand font-extrabold text-white text-base tracking-tight">
            WHO ARE <span className="text-emerald-400">YA?</span>
          </span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4">
        {/* Game Title Bar */}
        <div className="flex justify-between items-end mb-8 pb-5 border-b border-white/10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                <PhotoIcon className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-black font-brand text-white tracking-tight leading-none">
                  MYSTERY SCOUT
                </h1>
                <span className="text-xs text-white/50 font-medium">Uncover the blurred Premier League star</span>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
              <SparklesIcon className="w-3 h-3" /> Tactical Recon +35 XP
            </div>
          </div>

          <div className="text-right">
            <div className="text-white/40 font-black text-[10px] uppercase tracking-widest mb-1">
              Intel Attempts
            </div>
            <div
              className={clsx(
                "text-3xl font-black tabular-nums font-brand leading-none",
                attempts >= 6 ? "text-rose-400" : "text-emerald-400"
              )}
            >
              {attempts}
              <span className="text-white/30 mx-1 text-xl">/</span>8
            </div>
          </div>
        </div>

        {/* Mystery Image Card */}
        <div className="bg-slate-900 p-6 rounded-lg border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="relative w-full aspect-square max-w-xs mx-auto bg-slate-900 rounded-lg overflow-hidden mb-6 border border-white/10 group">
            {imageUrl && (
              <motion.img
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                src={imageUrl}
                className="absolute inset-0 w-full h-full object-cover transition-all duration-700 select-none pointer-events-none"
                style={{ filter: `blur(${solved ? 0 : blurLevel}px)` }}
                alt="Mystery Player"
              />
            )}

            {solved && (
              <div className="absolute inset-0 bg-emerald-500/15 mix-blend-screen pointer-events-none" />
            )}

            {/* Grid overlay for tactical radar aesthetic */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
          </div>

          {/* Intel Badges */}
          {revealedHints.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-2 justify-center">
              {revealedHints.map((hint, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-emerald-400 text-xs font-bold uppercase tracking-wider"
                >
                  📡 {hint}
                </span>
              ))}
            </div>
          )}

          {/* Feedback Banner */}
          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className={clsx(
                    "p-3.5 rounded-lg flex items-center gap-3 border text-sm font-bold uppercase tracking-tight",
                    solved
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                      : attempts >= 8
                      ? "bg-rose-500/15 text-rose-300 border-rose-500/40"
                      : "bg-white/5 text-white/80 border-white/10"
                  )}
                >
                  {solved ? (
                    <CheckCircleIcon className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircleIcon className="w-5 h-5 text-rose-400 shrink-0" />
                  )}
                  <span>{feedback}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {!solved && attempts < 8 && (
              <form onSubmit={submitGuess} className="relative">
                <input
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  className="w-full text-sm md:text-base p-3.5 pr-28 bg-white/5 border border-white/15 rounded-lg outline-none focus:border-emerald-500 focus:bg-white/10 focus:ring-2 focus:ring-emerald-500/20 text-white placeholder:text-white/30 font-bold transition-all uppercase"
                  placeholder="Type player name or surname..."
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!guessInput.trim()}
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-5 bg-emerald-600 text-white rounded-md font-black text-xs uppercase tracking-widest hover:bg-emerald-500 disabled:opacity-40 transition-colors shadow-sm active:scale-95"
                >
                  Confirm
                </button>
              </form>
            )}

            {(solved || attempts >= 8) && (
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => router.push("/minigames")}
                  className="flex-1 py-3 btn-primary-green rounded-md justify-center uppercase tracking-widest text-xs font-black"
                >
                  More Training Challenges
                </button>
                <button
                  onClick={() => router.push("/dashboard")}
                  className="flex-1 py-3 btn-glass rounded-md justify-center uppercase tracking-widest text-xs font-black"
                >
                  Back to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
