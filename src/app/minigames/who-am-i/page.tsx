'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { AcademicCapIcon, QuestionMarkCircleIcon, TrophyIcon, ClockIcon, SparklesIcon, ChevronLeftIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

const FALLBACK_QUIZZES = [
    {
        id: 'fallback-who-1',
        type: 'WHO_AM_I',
        answer: 'Luka Modric',
        difficulty: 'CASUAL',
        options: [
            'I won 6 UEFA Champions League titles with Real Madrid.',
            'I won the 2018 Ballon d’Or after captaining Croatia to the World Cup final.',
            'Before moving to Spain, I played in the Premier League for Tottenham Hotspur.',
            'I started my senior career with Dinamo Zagreb.'
        ]
    },
    {
        id: 'fallback-who-2',
        type: 'WHO_AM_I',
        answer: 'Kevin De Bruyne',
        difficulty: 'COMPETITIVE',
        options: [
            'I am a Belgian playmaker and multiple-time Premier League Champion with Manchester City.',
            'I previously played in the Bundesliga for Wolfsburg and Werder Bremen.',
            'I hold the record for fastest player to reach 100 Premier League assists.',
            'I was signed by Chelsea in 2012 from Genk before establishing myself in Germany.'
        ]
    },
    {
        id: 'fallback-who-3',
        type: 'WHO_AM_I',
        answer: 'Thierry Henry',
        difficulty: 'HARDCORE',
        options: [
            'I am the all-time top scorer for Arsenal and an Invincible of the 2003-04 season.',
            'I won the 1998 World Cup and UEFA Euro 2000 with France.',
            'I also won the sextuple with FC Barcelona in 2009 under Pep Guardiola.',
            'I finished my club career playing in MLS for the New York Red Bulls.'
        ]
    }
];

function WhoAmIQuizContent() {
    const { user } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const difficultyRaw = searchParams.get('difficulty') || 'CASUAL';
    const difficulty = difficultyRaw.toUpperCase() as 'CASUAL' | 'COMPETITIVE' | 'HARDCORE';

    const [quiz, setQuiz] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Game State
    const [hints, setHints] = useState<string[]>([]);
    const [visibleHints, setVisibleHints] = useState(1);
    const [userAnswer, setUserAnswer] = useState('');
    const [status, setStatus] = useState<'playing' | 'correct' | 'wrong'>('playing');
    const [resultData, setResultData] = useState<any>(null);
    const [timeElapsed, setTimeElapsed] = useState(0);

    const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!user) return;
        fetchQuiz();
    }, [user, difficulty]);

    useEffect(() => {
        if (status === 'playing' && quiz) {
            const int = setInterval(() => {
                setTimeElapsed(prev => prev + 1);
            }, 1000);
            setTimerInterval(int);
            return () => clearInterval(int);
        } else if (timerInterval) {
            clearInterval(timerInterval);
        }
    }, [status, quiz]);

    const fetchQuiz = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/minigames/quiz/daily?difficulty=${difficulty}`);
            const data = await res.json();

            let pickedQuiz = null;
            if (data.data && Array.isArray(data.data)) {
                const whoAmIQuizzes = data.data.filter((q: any) => q.type === 'WHO_AM_I');
                if (whoAmIQuizzes.length > 0) {
                    pickedQuiz = whoAmIQuizzes[0];
                }
            }

            if (!pickedQuiz) {
                pickedQuiz = FALLBACK_QUIZZES.find(q => q.difficulty === difficulty) || FALLBACK_QUIZZES[0];
            }

            setQuiz(pickedQuiz);
            if (pickedQuiz.options && Array.isArray(pickedQuiz.options)) {
                setHints(pickedQuiz.options);
            } else if (pickedQuiz.question) {
                setHints([pickedQuiz.question]);
            }

            if (difficulty === 'HARDCORE') {
                setVisibleHints(0);
            } else {
                setVisibleHints(1);
            }
        } catch {
            const fallback = FALLBACK_QUIZZES.find(q => q.difficulty === difficulty) || FALLBACK_QUIZZES[0];
            setQuiz(fallback);
            setHints(fallback.options);
            setVisibleHints(difficulty === 'HARDCORE' ? 0 : 1);
        } finally {
            setLoading(false);
        }
    };

    const handleRevealHint = () => {
        if (visibleHints < hints.length) {
            setVisibleHints(prev => prev + 1);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userAnswer.trim() || status !== 'playing') return;

        try {
            const res = await fetch('/api/minigames/quiz/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    quizId: quiz.id,
                    userAnswer: userAnswer.trim(),
                    timeTaken: timeElapsed,
                    hintsUsed: visibleHints
                })
            });

            if (res.ok) {
                const result = await res.json();
                setStatus(result.isCorrect ? 'correct' : 'wrong');
                setResultData(result);

                if (result.isCorrect) {
                    recordLocalWin(result.xpEarned || 50);
                }
            } else {
                // Local validation fallback
                const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
                const isCorrect = normalize(quiz.answer).includes(normalize(userAnswer)) || normalize(userAnswer).includes(normalize(quiz.answer));
                setStatus(isCorrect ? 'correct' : 'wrong');
                const xp = isCorrect ? (difficulty === 'HARDCORE' ? 60 : difficulty === 'COMPETITIVE' ? 35 : 20) : 0;
                setResultData({ isCorrect, xpEarned: xp, correctAnswer: quiz.answer });
                if (isCorrect) recordLocalWin(xp);
            }
        } catch {
            const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
            const isCorrect = normalize(quiz.answer).includes(normalize(userAnswer)) || normalize(userAnswer).includes(normalize(quiz.answer));
            setStatus(isCorrect ? 'correct' : 'wrong');
            const xp = isCorrect ? 35 : 0;
            setResultData({ isCorrect, xpEarned: xp, correctAnswer: quiz.answer });
            if (isCorrect) recordLocalWin(xp);
        }
    };

    const recordLocalWin = (xpToAdd: number) => {
        if (typeof window !== 'undefined') {
            try {
                const raw = localStorage.getItem('user_stats_gamification');
                let current = raw ? JSON.parse(raw) : { totalPlayed: 0, totalWins: 0, streak: 0, xp: 0 };
                current.totalPlayed = (current.totalPlayed || 0) + 1;
                current.totalWins = (current.totalWins || 0) + 1;
                current.streak = (current.streak || 0) + 1;
                current.xp = (current.xp || 0) + xpToAdd;
                localStorage.setItem('user_stats_gamification', JSON.stringify(current));
            } catch {
                // ignore
            }
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin" />
            </div>
        );
    }

    if (!quiz) return null;

    const accentColor = difficulty === 'HARDCORE' ? 'text-amber-400' : difficulty === 'COMPETITIVE' ? 'text-blue-400' : 'text-emerald-400';
    const accentBg = difficulty === 'HARDCORE' ? 'bg-amber-500/10 border-amber-500/20' : difficulty === 'COMPETITIVE' ? 'bg-blue-500/10 border-blue-500/20' : 'bg-emerald-500/10 border-emerald-500/20';

    return (
        <div className="min-h-screen bg-slate-950 text-white relative selection:bg-emerald-500 selection:text-white">
            <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/25 via-slate-950 to-slate-950 -z-10" />

            {/* Top Navigation */}
            <div className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800 py-3.5 px-4 sm:px-8">
                <div className="max-w-2xl mx-auto flex items-center justify-between">
                    <button
                        onClick={() => router.push('/minigames')}
                        className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                        <ChevronLeftIcon className="w-4 h-4 text-emerald-400" />
                        <span>All Games</span>
                    </button>
                    <span className="font-brand font-black text-sm text-white">
                        WHO AM <span className="text-emerald-400">I?</span>
                    </span>
                </div>
            </div>

            <div className="max-w-2xl mx-auto py-10 px-4">
                <div className="flex justify-between items-end mb-8 pb-4 border-b border-white/10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className={`p-2 rounded-xl border ${accentBg}`}>
                                <AcademicCapIcon className={`w-5 h-5 ${accentColor}`} />
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Who Am I?</h1>
                        </div>
                        <div className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${accentBg} ${accentColor}`}>
                            <SparklesIcon className="w-3 h-3" /> {difficulty}
                        </div>
                    </div>
                    {status === 'playing' && (
                        <div className="text-right">
                            <div className="flex items-center justify-end gap-1.5 text-slate-400 font-bold text-[10px] uppercase tracking-wider mb-1">
                                <ClockIcon className="w-3 h-3 text-emerald-400" /> Time
                            </div>
                            <div className="text-2xl font-black text-white font-mono leading-none">
                                {Math.floor(timeElapsed / 60)}:{(timeElapsed % 60).toString().padStart(2, '0')}
                            </div>
                        </div>
                    )}
                </div>

                <div className="glass-panel-dark p-6 sm:p-8 rounded-xl border border-white/10 shadow-lg relative overflow-hidden">
                    <div className="space-y-3 mb-6">
                        {visibleHints === 0 && difficulty === 'HARDCORE' && (
                            <motion.div 
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="text-center p-6 border border-dashed border-amber-500/30 rounded-lg bg-white/5"
                            >
                                <QuestionMarkCircleIcon className="w-10 h-10 mx-auto text-amber-400/50 mb-2" />
                                <h3 className="text-amber-400 font-black uppercase tracking-wider text-xs mb-1">Hardcore Mode</h3>
                                <p className="text-slate-400 text-xs font-medium mb-4">Hints are locked. Tap below to unlock the initial reconnaissance clue.</p>
                                <button
                                    onClick={handleRevealHint}
                                    className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-md transition-colors cursor-pointer shadow-sm active:scale-95"
                                >
                                    Reveal First Clue
                                </button>
                            </motion.div>
                        )}

                        <AnimatePresence>
                            {hints.slice(0, visibleHints).map((hint, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ x: -15, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: idx * 0.08 }}
                                    className="p-3.5 sm:p-4 bg-white/5 rounded-lg border border-white/10 flex items-start gap-3 hover:border-emerald-500/30 transition-colors"
                                >
                                    <div className={`w-7 h-7 rounded-md flex items-center justify-center font-black text-xs shrink-0 border ${accentBg} ${accentColor} font-mono`}>
                                        {idx + 1}
                                    </div>
                                    <p className="text-slate-200 font-medium text-sm leading-relaxed pt-0.5">{hint}</p>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    {status === 'playing' && visibleHints < hints.length && visibleHints > 0 && (
                        <button
                            onClick={handleRevealHint}
                            className="w-full py-2.5 mb-6 border border-dashed border-white/10 hover:border-emerald-500/40 rounded-md text-slate-400 hover:text-emerald-400 font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer bg-white/5 hover:bg-white/10"
                        >
                            <QuestionMarkCircleIcon className="w-4 h-4 text-emerald-400" /> Request Next Clue ({visibleHints}/{hints.length})
                        </button>
                    )}

                    <div>
                        {status === 'playing' ? (
                            <form onSubmit={handleSubmit} className="relative group">
                                <input
                                    type="text"
                                    value={userAnswer}
                                    onChange={(e) => setUserAnswer(e.target.value)}
                                    placeholder="Type player's full name or surname..."
                                    className="w-full text-sm p-3.5 pr-28 bg-slate-900/90 border border-white/15 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white font-bold placeholder:text-slate-500 transition-colors"
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    disabled={!userAnswer.trim()}
                                    className="absolute right-1.5 top-1.5 bottom-1.5 px-5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-md font-black text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-30 transition-all cursor-pointer active:scale-95"
                                >
                                    Lock In
                                </button>
                            </form>
                        ) : (
                            <motion.div 
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className={`p-6 rounded-lg text-center border shadow-lg ${
                                    status === 'correct' 
                                        ? 'bg-emerald-950/30 border-emerald-500/40' 
                                        : 'bg-rose-950/30 border-rose-500/40'
                                }`}
                            >
                                <div className="text-4xl mb-3">{status === 'correct' ? '🏆' : '❌'}</div>
                                <h2 className={`text-xl font-black mb-2 uppercase tracking-tight ${
                                    status === 'correct' ? 'text-emerald-400' : 'text-rose-400'
                                }`}>
                                    {status === 'correct' ? 'Tactical Masterclass!' : 'Off Target!'}
                                </h2>

                                <div className="text-slate-400 font-bold mb-5 flex flex-col items-center">
                                    <span className="text-[10px] uppercase tracking-widest mb-0.5 text-slate-500">Player Identity</span>
                                    <span className="text-lg text-white font-black uppercase border-b border-emerald-500/40 px-3 pb-1">{resultData?.correctAnswer}</span>
                                </div>

                                {status === 'correct' && (
                                    <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1.5 rounded-md mb-5">
                                        <TrophyIcon className="w-4 h-4 text-emerald-400" />
                                        <span className="text-emerald-300 font-mono font-black text-sm">+{resultData?.xpEarned || 50} XP</span>
                                    </div>
                                )}

                                <div className="flex gap-3 justify-center">
                                    <button
                                        onClick={fetchQuiz}
                                        className="py-2.5 px-5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-md font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-sm active:scale-95"
                                    >
                                        Next Player
                                    </button>
                                    <button
                                        onClick={() => router.push('/minigames')}
                                        className="py-2.5 px-5 bg-white/10 hover:bg-white/15 text-white rounded-md font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
                                    >
                                        Arena Hub
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function WhoAmIPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin" />
            </div>
        }>
            <WhoAmIQuizContent />
        </Suspense>
    );
}
