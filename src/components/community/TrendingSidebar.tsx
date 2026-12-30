'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface TrendingItem {
    id: string;
    slug?: string | null;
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
        return <div className="animate-pulse bg-slate-900 border border-slate-800 rounded-lg h-52 w-full" />;
    }

    return (
        <section className="bg-slate-900 rounded-lg p-5 shadow-sm border border-slate-800">
            <h2 className="text-sm font-bold text-white mb-3.5">
                Trending Squads
            </h2>

            {lineups.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                    No trending lineups yet.
                </p>
            ) : (
                <div className="divide-y divide-slate-800">
                    {lineups.map((item, index) => (
                        <Link
                            key={item.id}
                            href={`/lineup/${item.slug || item.id}`}
                            className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3 group transition-colors"
                        >
                            <span className="font-bold text-sm text-emerald-400 w-5 text-center tabular-nums shrink-0">
                                {index + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-white text-xs truncate group-hover:text-emerald-400 transition-colors">
                                    {item.name}
                                </h3>
                                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                    {item.user?.name || 'Manager'} · <span className="text-emerald-400 font-medium">{item.formation || '4-3-3'}</span>
                                </p>
                            </div>
                            {item._count?.likes !== undefined && (
                                <span className="text-xs font-semibold text-slate-400 tabular-nums shrink-0">
                                    {item._count.likes} likes
                                </span>
                            )}
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}
