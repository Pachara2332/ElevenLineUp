'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface TrendingItem {
    id: string;
    name: string;
    user?: {
        name: string;
        username?: string | null;
        avatar: string | null;
    };
    _count?: {
        likes: number;
    };
    formation?: string;
}

export default function TrendingSidebar() {
    const [lineups, setLineups] = useState<TrendingItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchTrending() {
            try {
                const res = await fetch('/api/community/trending?type=lineups&limit=5');
                if (res.ok) {
                    const data = await res.json();
                    const list = Array.isArray(data) ? data : (data?.data || []);
                    setLineups(Array.isArray(list) ? list : []);
                }
            } catch (error) {
                console.error('Failed to fetch trending', error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchTrending();
    }, []);

    if (isLoading) {
        return <div className="animate-pulse bg-white/5 rounded-xl h-64 w-full"></div>;
    }

    return (
        <div className="glass-panel-dark rounded-xl p-6 shadow-sm border border-white/10">
            <h2 className="text-sm font-black font-brand text-white mb-4 flex items-center gap-2 uppercase tracking-wider">
                <span>🔥</span> Trending Squads
            </h2>

            <div className="divide-y divide-white/5">
                {lineups.map((item, index) => (
                    <Link
                        key={item.id}
                        href={`/lineup/${item.id}`}
                        className="py-3 flex items-center gap-3 group transition-colors block"
                    >
                        <div className="font-black text-base text-emerald-500/60 w-5 text-center group-hover:text-emerald-400 transition-colors font-mono shrink-0">
                            {index + 1}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <h3 className="font-bold text-white text-xs truncate group-hover:text-emerald-300 transition-colors">
                                {item.name}
                            </h3>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                by {item.user?.name || 'Tactician'} • <span className="font-mono text-emerald-400">{item.formation || '4-3-3'}</span>
                            </p>
                        </div>
                        {item._count?.likes !== undefined && (
                            <div className="text-[10px] font-mono font-bold bg-white/[0.04] text-emerald-400 px-2 py-0.5 rounded-full shrink-0">
                                {item._count.likes} 🔥
                            </div>
                        )}
                    </Link>
                ))}
            </div>
        </div>
    );
}
