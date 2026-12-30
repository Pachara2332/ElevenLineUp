'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useRouter } from 'next/navigation';
import CreatePostBox from '@/features/community/components/CreatePostBox';
import FeedList from '@/features/community/components/FeedList';
import SuggestedTeams from '@/features/community/components/SuggestedTeams';
import WeeklyChallenge from '@/features/community/components/WeeklyChallenge';
import TrendingSidebar from '@/components/community/TrendingSidebar';
import PollCard from '@/components/community/PollCard';

const FEATURED_POLL = {
    id: 'poll-featured-1',
    question: 'Who is the most influential Premier League playmaker this season?',
    options: [
        { id: 'opt-1', text: 'Cole Palmer (Chelsea)', _count: { votes: 142 } },
        { id: 'opt-2', text: 'Bukayo Saka (Arsenal)', _count: { votes: 128 } },
        { id: 'opt-3', text: 'Mohamed Salah (Liverpool)', _count: { votes: 165 } },
        { id: 'opt-4', text: 'Kevin De Bruyne (Man City)', _count: { votes: 79 } },
    ],
    expiresAt: null,
    creator: {
        name: 'ElevenLineUp',
        avatar: null
    },
    _count: {
        votes: 514
    }
};

export default function CommunityPage() {
    const { user, isLoading, isAuthenticated } = useAuth();
    const router = useRouter();
    const [activePoll, setActivePoll] = useState<any>(FEATURED_POLL);

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isLoading, isAuthenticated, router]);

    useEffect(() => {
        fetch('/api/community/polls?limit=1')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data && data.data.length > 0) {
                    setActivePoll(data.data[0]);
                }
            })
            .catch(() => {});
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white">
                <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6">
                    <div className="space-y-6">
                        <div className="h-64 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
                        <div className="h-36 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
                    </div>
                    <div className="h-72 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
                </div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-950 text-white selection:bg-emerald-600 selection:text-white">
            <div className="px-4 pb-16 pt-6 sm:px-6 md:px-8">
                <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
                    <main className="w-full space-y-6">
                        <WeeklyChallenge />
                        <CreatePostBox />
                        <FeedList />
                    </main>

                    <aside className="space-y-6 lg:sticky lg:top-20">
                        <TrendingSidebar />
                        {activePoll && <PollCard poll={activePoll} />}
                        <SuggestedTeams />
                    </aside>
                </div>
            </div>
        </div>
    );
}
