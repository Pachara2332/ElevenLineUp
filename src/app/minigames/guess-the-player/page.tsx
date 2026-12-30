'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PhotoIcon, MagnifyingGlassIcon, TrophyIcon, ClockIcon, SparklesIcon, ChevronLeftIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import { motion } from 'framer-motion';

const FALLBACK_IMAGE_QUIZZES = [
    {
        id: 'img-quiz-1',
        type: 'IMAGE',
        answer: 'Erling Haaland',
        imageUrl: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=800&auto=format&fit=crop',
        difficulty: 'CASUAL'
    },
    {
        id: 'img-quiz-2',
        type: 'IMAGE',
        answer: 'Mohamed Salah',
        imageUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=800&auto=format&fit=crop',
        difficulty: 'COMPETITIVE'
    },
    {
        id: 'img-quiz-3',
        type: 'IMAGE',
        answer: 'Bukayo Saka',
        imageUrl: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?q=80&w=800&auto=format&fit=crop',
        difficulty: 'HARDCORE'
    }
];

function GuessThePlayerContent() {
    const { user } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const difficultyRaw = searchParams.get('difficulty') || 'CASUAL';
    const difficulty = difficultyRaw.toUpperCase() as 'CASUAL' | 'COMPETITIVE' | 'HARDCORE';

    const [quiz, setQuiz] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Game State
    const initialBlur = difficulty === 'HARDCORE' ? 35 : difficulty === 'COMPETITIVE' ? 22 : 12;
    const [currentBlur, setCurrentBlur] = useState(initialBlur);
    const [clarityLevel, setClarityLevel] = useState(0); 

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

            let picked = null;
            if (data.data && Array.isArray(data.data)) {
                const imageQuizzes = data.data.filter((q: any) => q.type === 'IMAGE');
                if (imageQuizzes.length > 0) {
                    picked = imageQuizzes[0];
                }
            }

            if (!picked) {
                picked = FALLBACK_IMAGE_QUIZZES.find(q => q.difficulty === difficulty) || FALLBACK_IMAGE_QUIZZES[0];
            }

            setQuiz(picked);
            setCurrentBlur(initialBlur);
            setClarityLevel(0);
            setStatus('playing');
            setUserAnswer('');
            setTimeElapsed(0);
        } catch {
            const fallback = FALLBACK_IMAGE_QUIZZES.find(q => q.difficulty === difficulty) || FALLBACK_IMAGE_QUIZZES[0];
            setQuiz(fallback);
            setCurrentBlur(initialBlur);
            setClarityLevel(0);
            setStatus('playing');
            setUserAnswer('');
            setTimeElapsed(0);
        } finally {
            setLoading(false);
        }
    };

    const handleRevealMore = () => {
        if (currentBlur > 0) {
            setCurrentBlur(prev => Math.max(0, prev - 8)); 
            setClarityLevel(prev => prev + 1);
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
                    hintsUsed: clarityLevel
                })
            });

            if (res.ok) {
                const result = await res.json();
                setStatus(result.isCorrect ? 'correct' : 'wrong');
                setResultData(result);
                setCurrentBlur(0);
                if (result.isCorrect) {
                    recordLocalWin(result.xpEarned || 40);
                }
            } else {
                // Fallback fuzzy check
                const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
                const isCorrect = normalize(quiz.answer).includes(normalize(userAnswer)) || normalize(userAnswer).includes(normalize(quiz.answer));
                setStatus(isCorrect ? 'correct' : 'wrong');
                const xp = isCorrect ? (difficulty === 'HARDCORE' ? 50 : difficulty === 'COMPETITIVE' ? 30 : 20) : 0;
                setResultData({ isCorrect, xpEarned: xp, correctAnswer: quiz.answer });
                setCurrentBlur(0);
                if (isCorrect) recordLocalWin(xp);
            }
        } catch {
            const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
            const isCorrect = normalize(quiz.answer).includes(normalize(userAnswer)) || normalize(userAnswer).includes(normalize(quiz.answer));
            setStatus(isCorrect ? 'correct' : 'wrong');
            const xp = isCorrect ? 30 : 0;
            setResultData({ isCorrect, xpEarned: xp, correctAnswer: quiz.answer });
            setCurrentBlur(0);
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
                        GUESS THE <span className="text-emerald-400">PLAYER</span>
                    </span>
                </div>
            </div>

            <div className="max-w-2xl mx-auto py-10 px-4">
                <div className="flex justify-between items-end mb-8 pb-4 border-b border-white/10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className={`p-2 rounded-xl border ${accentBg}`}>
                                <PhotoIcon className={`w-5 h-5 ${accentColor}`} />
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Guess The Player</h1>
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
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-6 bg-slate-900 border border-white/10 flex items-center justify-center group shadow-inner">
                        {quiz.imageUrl ? (
                            <Image
                                src={quiz.imageUrl}
                                alt="Guess the player"
                                fill
                                unoptimized
                                className="object-cover transition-all duration-700 ease-out"
                                style={{ filter: `blur(${currentBlur}px)` }}
                            />
                        ) : (
                            <div className="text-slate-500 font-black flex flex-col items-center gap-2">
                                <PhotoIcon className="w-12 h-12 opacity-30" />
                                <span className="text-xs uppercase tracking-widest">Image Loading</span>
                            </div>
                        )}

                        {difficulty === 'HARDCORE' && status === 'playing' && currentBlur > 0 && (
                            <div className="absolute inset-0 bg-amber-950/20 mix-blend-color-burn pointer-events-none" />
                        )}
                    </div>

                    {status === 'playing' && currentBlur > 0 && (
                        <button
                            onClick={handleRevealMore}
                            className="w-full py-2.5 mb-6 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-md font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                        >
                            <MagnifyingGlassIcon className="w-4 h-4 text-emerald-400" /> Sharpen Image Focus (-5 XP)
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
                                    Guess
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
                                <div className="text-4xl mb-3">{status === 'correct' ? '👀' : '❌'}</div>
                                <h2 className={`text-xl font-black mb-2 uppercase tracking-tight ${
                                    status === 'correct' ? 'text-emerald-400' : 'text-rose-400'
                                }`}>
                                    {status === 'correct' ? 'Eagle Eye Tactical Recognition!' : 'Unrecognized Player!'}
                                </h2>

                                <div className="text-slate-400 font-bold mb-5 flex flex-col items-center">
                                    <span className="text-[10px] uppercase tracking-widest mb-0.5 text-slate-500">Player Identity</span>
                                    <span className="text-lg text-white font-black uppercase border-b border-emerald-500/40 px-3 pb-1">{resultData?.correctAnswer}</span>
                                </div>

                                {status === 'correct' && (
                                    <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1.5 rounded-md mb-5">
                                        <TrophyIcon className="w-4 h-4 text-emerald-400" />
                                        <span className="text-emerald-300 font-mono font-black text-sm">+{resultData?.xpEarned || 35} XP</span>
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

export default function GuessThePlayerPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin" />
            </div>
        }>
            <GuessThePlayerContent />
        </Suspense>
    );
}
