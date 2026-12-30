'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';

type SuggestedTeam = {
    id: string;
    name: string;
    logo: string;
    isFollowing: boolean;
};

export default function SuggestedTeams() {
    const { user } = useAuth();
    const [teams, setTeams] = useState<SuggestedTeam[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const fetchTeams = async () => {
            try {
                const res = await fetch('/api/community/teams/suggested');
                const data = await res.json();
                if (data.success) {
                    setTeams(data.data?.teams ?? []);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchTeams();
    }, [user]);

    const toggleFollow = async (teamId: string, currentStatus: boolean) => {
        setTeams(teams.map(t => t.id === teamId ? { ...t, isFollowing: !currentStatus } : t));

        try {
            await fetch(`/api/teams/${teamId}/follow`, { method: 'POST' });
        } catch (err) {
            setTeams(teams.map(t => t.id === teamId ? { ...t, isFollowing: currentStatus } : t));
            console.error(err);
        }
    };

    if (!user || loading || !teams || teams.length === 0) return null;

    const validTeams = teams.filter(t =>
        t.name &&
        t.name !== 'Unknown Team' &&
        t.logo &&
        !t.logo.includes('undefined') &&
        !t.logo.includes('null')
    );

    if (validTeams.length === 0) return null;

    return (
        <section className="bg-slate-900 rounded-lg p-5 shadow-sm border border-slate-800">
            <h3 className="text-sm font-bold text-white mb-3.5">
                Suggested Clubs
            </h3>
            <div className="divide-y divide-slate-800">
                {validTeams.map(team => (
                    <div key={team.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <img src={team.logo} alt={team.name} className="w-6 h-6 object-contain shrink-0" />
                            <p className="font-medium text-white text-xs truncate">{team.name}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => toggleFollow(team.id, team.isFollowing)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                                team.isFollowing
                                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 hover:bg-slate-700'
                                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                            }`}
                        >
                            {team.isFollowing ? 'Following' : 'Follow'}
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
}
