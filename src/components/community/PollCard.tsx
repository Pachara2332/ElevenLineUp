'use client';

import { useState } from 'react';
import clsx from 'clsx';

interface PollOption {
    id: string;
    text: string;
    _count: {
        votes: number;
    };
}

interface Poll {
    id: string;
    question: string;
    options: PollOption[];
    expiresAt: string | null;
    creator: {
        name: string;
        avatar: string | null;
    };
    _count: {
        votes: number;
    };
}

interface PollCardProps {
    poll: Poll;
    userVotedOptionId?: string | null;
}

export default function PollCard({ poll, userVotedOptionId = null }: PollCardProps) {
    const [votedOption, setVotedOption] = useState<string | null>(userVotedOptionId);
    const [isVoting, setIsVoting] = useState(false);
    const [localPoll, setLocalPoll] = useState(poll);

    const totalVotes = localPoll._count.votes;
    const isExpired = poll.expiresAt ? new Date(poll.expiresAt) < new Date() : false;
    const showResults = votedOption !== null || isExpired;

    const applyLocalVote = (optionId: string) => {
        setVotedOption(optionId);
        setLocalPoll(prev => ({
            ...prev,
            _count: { votes: prev._count.votes + 1 },
            options: prev.options.map(opt =>
                opt.id === optionId
                    ? { ...opt, _count: { votes: opt._count.votes + 1 } }
                    : opt
            )
        }));
    };

    const handleVote = async (optionId: string) => {
        if (votedOption || isVoting || isExpired) return;

        setIsVoting(true);
        try {
            const res = await fetch(`/api/community/polls/${poll.id}/vote`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ optionId }),
            });

            if (res.ok || poll.id.startsWith('poll-featured')) {
                applyLocalVote(optionId);
            }
        } catch {
            if (poll.id.startsWith('poll-featured')) {
                applyLocalVote(optionId);
            }
        } finally {
            setIsVoting(false);
        }
    };

    return (
        <section className="bg-slate-900 rounded-lg p-5 shadow-sm border border-slate-800">
            <div className="flex items-start gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold text-xs shrink-0">
                    {poll.creator.avatar ? (
                        <img src={poll.creator.avatar} alt={poll.creator.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                        poll.creator.name.charAt(0).toUpperCase()
                    )}
                </div>
                <div className="min-w-0">
                    <h3 className="text-white font-semibold text-sm leading-snug">{poll.question}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                        {poll.creator.name} — {totalVotes} votes ({isExpired ? 'Ended' : 'Active'})
                    </p>
                </div>
            </div>

            <div className="space-y-2">
                {localPoll.options.map((option) => {
                    const percentage = totalVotes > 0 ? Math.round((option._count.votes / totalVotes) * 100) : 0;
                    const isSelected = votedOption === option.id;

                    return (
                        <button
                            type="button"
                            key={option.id}
                            onClick={() => handleVote(option.id)}
                            disabled={showResults || isVoting}
                            className={clsx(
                                "relative w-full text-left p-2.5 min-h-[40px] rounded-md border transition-colors overflow-hidden cursor-pointer disabled:cursor-default",
                                showResults
                                    ? isSelected
                                        ? "border-emerald-500/40 bg-slate-950"
                                        : "border-slate-800 bg-slate-950/60"
                                    : "border-slate-800 hover:border-emerald-500/40 hover:bg-slate-800/60 bg-slate-950/60"
                            )}
                        >
                            {showResults && (
                                <div
                                    className={clsx(
                                        "absolute top-0 left-0 h-full transition-all duration-500",
                                        isSelected ? "bg-emerald-500/15" : "bg-slate-800/60"
                                    )}
                                    style={{ width: `${percentage}%` }}
                                />
                            )}

                            <div className="relative z-10 flex justify-between items-center gap-2 text-xs">
                                <span className={clsx("font-medium", isSelected ? "text-emerald-300 font-semibold" : "text-slate-200")}>
                                    {option.text}
                                </span>

                                {showResults && (
                                    <span className="font-semibold text-emerald-400 tabular-nums shrink-0">
                                        {percentage}%
                                    </span>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
