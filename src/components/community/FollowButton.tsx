'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlusIcon, UserMinusIcon } from '@heroicons/react/24/outline';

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
                router.refresh();
                if (onToggle) onToggle(newState);
            }
        } catch (error) {
            console.error('Error following user:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleFollow}
            disabled={isLoading}
            className={`inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-md text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                isFollowing
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 hover:bg-slate-700'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
            }`}
        >
            {isLoading ? (
                <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : isFollowing ? (
                <>
                    <UserMinusIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Following</span>
                </>
            ) : (
                <>
                    <UserPlusIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Follow</span>
                </>
            )}
        </button>
    );
}
