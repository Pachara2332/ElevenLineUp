'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlusIcon, UserMinusIcon } from '@heroicons/react/24/solid';

interface FollowButtonProps {
    targetUserId: string;
    initialIsFollowing?: boolean;
    onToggle?: (isFollowing: boolean) => void;
}

export default function FollowButton({ targetUserId, initialIsFollowing = false, onToggle }: FollowButtonProps) {
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleFollow = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/community/follow', {
                method: isFollowing ? 'DELETE' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetUserId }),
            });

            if (res.ok) {
                const newState = !isFollowing;
                setIsFollowing(newState);
                router.refresh(); // Refresh to update feed or counts
                if (onToggle) onToggle(newState);
            } else {
                console.error('Failed to toggle follow');
            }
        } catch (error) {
            console.error('Error following user:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button
            onClick={handleFollow}
            disabled={isLoading}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${isFollowing
                    ? 'bg-white/10 text-emerald-300 border border-emerald-500/30 hover:bg-white/15'
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20 active:scale-95'
                }`}
        >
            {isLoading ? (
                <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : isFollowing ? (
                <>
                    <UserMinusIcon className="w-5 h-5" />
                    <span>Following</span>
                </>
            ) : (
                <>
                    <UserPlusIcon className="w-5 h-5" />
                    <span>Follow</span>
                </>
            )}
        </button>
    );
}
