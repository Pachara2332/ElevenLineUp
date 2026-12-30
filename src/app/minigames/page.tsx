'use client';

import Link from 'next/link';
import {
  PhotoIcon,
  PuzzlePieceIcon,
  PlayIcon,
  AcademicCapIcon,
  EyeIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';

const games = [
  {
    id: 'who-are-ya',
    title: 'Who Are Ya?',
    subtitle: 'Player Reconnaissance',
    description: 'Identify the mystery footballer using nationality, league, club, and age clues within 8 attempts.',
    icon: PhotoIcon,
    href: '/minigames/who-are-ya',
    badge: 'Daily',
    reward: '+100 XP',
  },
  {
    id: 'tictactoe',
    title: 'Immaculate Grid',
    subtitle: '3×3 Club & Country Grid',
    description: 'Fill each intersection with a footballer who matches both the row and column club or nation criteria.',
    icon: PuzzlePieceIcon,
    href: '/minigames/tictactoe',
    badge: '9 Cells',
    reward: '+150 XP',
  },
  {
    id: 'missing-xi',
    title: 'Missing XI',
    subtitle: 'Historic Match Lineups',
    description: 'Rebuild classic Champions League winning starting lineups by naming the missing starters.',
    icon: ShieldCheckIcon,
    href: '/minigames/missing-xi',
    badge: 'UCL',
    reward: '+120 XP',
  },
  {
    id: 'who-am-i',
    title: 'Who Am I?',
    subtitle: 'Career Clue Quiz',
    description: 'Deduce the player from progressive career milestones, honours, and transfer timeline hints.',
    icon: AcademicCapIcon,
    href: '/minigames/who-am-i',
    badge: 'Trivia',
    reward: '+80 XP',
  },
  {
    id: 'guess-the-player',
    title: 'Guess The Player',
    subtitle: 'Visual Identification',
    description: 'Identify footballers through progressive image clarity levels. Fewer reveals award higher XP.',
    icon: EyeIcon,
    href: '/minigames/guess-the-player',
    badge: 'Visual',
    reward: '+75 XP',
  },
];

export default function MinigamesPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-8 pb-16 space-y-6">
        <section className="bg-slate-900 rounded-lg p-6 border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Football Minigames
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-xl leading-relaxed">
              Test your football knowledge across five daily game modes to earn XP and build your streak.
            </p>
          </div>

          <Link
            href="/minigames/quiz-hub"
            className="inline-flex items-center justify-center px-4 min-h-[42px] rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white text-xs font-semibold transition-colors shrink-0"
          >
            Difficulty Hub
          </Link>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {games.map((game) => (
            <Link
              key={game.id}
              href={game.href}
              className="group flex flex-col justify-between bg-slate-900 rounded-lg p-5 border border-slate-800 hover:border-emerald-500/40 transition-colors shadow-sm h-full"
            >
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div className="w-10 h-10 rounded-md bg-slate-950 border border-slate-800 flex items-center justify-center text-emerald-400">
                    <game.icon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
                      {game.badge}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {game.reward}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-slate-400 mb-0.5">{game.subtitle}</p>
                  <h2 className="text-lg font-bold text-white tracking-tight mb-1.5 group-hover:text-emerald-400 transition-colors">
                    {game.title}
                  </h2>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {game.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-400">Play</span>
                <span className="w-7 h-7 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition-colors">
                  <PlayIcon className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
