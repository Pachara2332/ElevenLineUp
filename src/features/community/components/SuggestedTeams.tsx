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
        <div className="glass-panel-dark rounded-xl p-6 shadow-sm border border-white/10">
            <h3 className="text-sm font-black font-brand text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                <span>🛡️</span> Suggested Clubs
            </h3>
            <div className="divide-y divide-white/5">
                {validTeams.map(team => (
                    <div key={team.id} className="py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <img src={team.logo} alt={team.name} className="w-7 h-7 object-contain" />
                            <p className="font-bold text-white text-xs truncate max-w-[130px]">{team.name}</p>
                        </div>
                        <button
                            onClick={() => toggleFollow(team.id, team.isFollowing)}
                            className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                                team.isFollowing
                                    ? 'bg-white/10 text-emerald-300 border border-emerald-500/30 hover:bg-white/15'
                                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                            }`}
                        >
                            {team.isFollowing ? 'Following' : 'Follow'}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
