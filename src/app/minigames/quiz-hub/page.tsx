'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';

export default function QuizHubPage() {
    const router = useRouter();

    const difficultyModes = [
        {
            id: 'CASUAL',
            label: 'Casual',
            description: 'Relaxed pace with unlimited hints. Ideal for daily warmups.',
            xpBase: 20,
        },
        {
            id: 'COMPETITIVE',
            label: 'Competitive',
            description: 'Timed rounds with limited hints. Counts toward weekly rankings.',
            xpBase: 35,
        },
        {
            id: 'HARDCORE',
            label: 'Hardcore',
            description: 'Obscure players, strict timer, no hints. Single attempt.',
            xpBase: 60,
        }
    ];

    const quizTypes = [
        {
            id: 'who-am-i',
            name: 'Who Am I?',
            subtitle: 'Progressive Clue Quiz',
            description: 'Deduce the mystery player from their honours, former clubs, and career milestones.'
        },
        {
            id: 'guess-the-player',
            name: 'Guess The Player',
            subtitle: 'Visual Identification',
            description: 'Recognize footballers under progressive image clarity levels.'
        }
    ];

    const handleSelectMode = (typeId: string, difficulty: string) => {
        router.push(`/minigames/${typeId}?difficulty=${difficulty}`);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <main className="max-w-4xl mx-auto py-6 px-4 sm:px-6 pb-16 space-y-6">
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => router.push('/minigames')}
                        className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                        <ChevronLeftIcon className="w-4 h-4 text-emerald-400" />
                        <span>All Minigames</span>
                    </button>
                </div>

                <section className="bg-slate-900 rounded-lg p-6 border border-slate-800 shadow-sm">
                    <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                        Quiz Difficulty Hub
                    </h1>
                    <p className="text-sm text-slate-400 mt-1 max-w-xl">
                        Select a quiz mode and difficulty tier. Higher difficulties award more XP.
                    </p>
                </section>

                <div className="space-y-5">
                    {quizTypes.map((quiz) => (
                        <section key={quiz.id} className="bg-slate-900 p-6 rounded-lg border border-slate-800 shadow-sm">
                            <div className="mb-5">
                                <p className="text-xs text-emerald-400 font-medium">{quiz.subtitle}</p>
                                <h2 className="text-xl font-bold text-white mt-0.5">{quiz.name}</h2>
                                <p className="text-slate-400 text-xs mt-1">{quiz.description}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {difficultyModes.map((mode) => (
                                    <button
                                        type="button"
                                        key={mode.id}
                                        onClick={() => handleSelectMode(quiz.id, mode.id)}
                                        className="text-left p-4 rounded-md border border-slate-800 bg-slate-950/70 hover:border-emerald-500/40 hover:bg-slate-800/60 transition-colors cursor-pointer"
                                    >
                                        <div className="flex justify-between items-center mb-2">
                                            <h3 className="text-sm font-bold text-white">{mode.label}</h3>
                                            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full tabular-nums">
                                                +{mode.xpBase} XP
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed">{mode.description}</p>
                                    </button>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </main>
        </div>
    );
}
