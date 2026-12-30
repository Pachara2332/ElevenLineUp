'use client';

import { useState, useEffect, useRef } from 'react';
import { BellIcon } from '@heroicons/react/24/outline';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { io } from 'socket.io-client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useRouter } from 'next/navigation';

interface Notification {
    id: string;
    type: 'LIKE' | 'COMMENT' | 'FOLLOW' | 'POLL_VOTE';
    message?: string;
    entityId?: string | null;
    isRead: boolean;
    createdAt: string;
    actor: {
        name: string;
        username?: string | null;
        avatar: string | null;
    };
    post?: {
        id: string;
        content?: string;
        imageUrl?: string | null;
        author?: {
            name: string;
            username?: string | null;
        };
    } | null;
}

const getNotificationCopy = (notification: Notification) => {
    if (notification.message) return notification.message;

    switch (notification.type) {
        case 'LIKE':
            return 'liked your post';
        case 'COMMENT':
            return 'commented on your post';
        case 'FOLLOW':
            return 'started following you';
        case 'POLL_VOTE':
            return 'voted on your poll';
        default:
            return 'interacted with you';
    }
};

export default function NotificationDropdown() {
    const { user } = useAuth();
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const queryClient = useQueryClient();

    const { data: notifications = [] } = useQuery({
        queryKey: ['notifications'],
        queryFn: async () => {
            const res = await fetch('/api/notifications');
            if (!res.ok) throw new Error('Failed to fetch notifications');
            const data = await res.json();
            return (Array.isArray(data) ? data : data.data?.notifications ?? []) as Notification[];
        },
        enabled: Boolean(user),
    });

    useEffect(() => {
        if (!user) return;

        const socket = io();

        socket.on('connect', () => {
            socket.emit('join', `user-${user.userId}`);
        });

        socket.on('notification', (newNotification: Notification) => {
            queryClient.setQueryData<Notification[]>(['notifications'], (current = []) => [
                newNotification,
                ...current.filter((notification) => notification.id !== newNotification.id),
            ]);
        });

        return () => {
            socket.disconnect();
        };
    }, [user, queryClient]);

    const unreadCount = notifications.filter((n: Notification) => !n.isRead).length;

    const readMutation = useMutation({
        mutationFn: async (id: string) => {
            await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
    });

    const markAllReadMutation = useMutation({
        mutationFn: async () => {
            await fetch('/api/notifications?action=markAllRead', { method: 'PUT' });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
    });

    const handleRead = (notification: Notification) => {
        if (!notification.isRead) {
            readMutation.mutate(notification.id);
        }
        setIsOpen(false);
        const postId = notification.post?.id || notification.entityId;
        if (postId && (notification.type === 'LIKE' || notification.type === 'COMMENT')) {
            router.push(`/community#post-${postId}`);
        } else if (notification.type === 'FOLLOW' && notification.actor.username) {
            router.push(`/u/${notification.actor.username}`);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="relative w-9 h-9 rounded-full text-slate-400 hover:text-white hover:bg-slate-800/60 active:scale-95 inline-flex items-center justify-center transition-[color,background-color,transform] duration-150 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
            >
                <BellIcon className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 inline-flex items-center justify-center shrink-0 rounded-full bg-emerald-600 text-[10px] font-bold text-white leading-none">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] md:w-96 bg-slate-900 rounded-xl shadow-md border border-slate-800 overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                        <h3 className="text-sm font-bold text-white">Notifications</h3>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={() => markAllReadMutation.mutate()}
                                className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>

                    <div className="max-h-96 overflow-y-auto divide-y divide-slate-800">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-slate-400 text-sm">
                                No notifications yet.
                            </div>
                        ) : (
                            notifications.map((notification: Notification) => (
                                <button
                                    type="button"
                                    key={notification.id}
                                    onClick={() => handleRead(notification)}
                                    className={`w-full text-left p-3.5 flex gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer ${
                                        !notification.isRead ? 'bg-emerald-500/5' : ''
                                    }`}
                                >
                                    <div className="shrink-0">
                                        <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-700 bg-slate-800">
                                            {notification.actor.avatar ? (
                                                <img
                                                    src={notification.actor.avatar}
                                                    alt={notification.actor.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-emerald-400 font-bold text-xs">
                                                    {notification.actor.name.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-slate-200 break-words leading-snug">
                                            <span className="font-semibold text-white">{notification.actor.name}</span>{' '}
                                            {getNotificationCopy(notification)}
                                        </p>
                                        {notification.post?.content && (
                                            <p className="mt-1 truncate rounded bg-slate-950/70 px-2 py-1 text-xs text-slate-400">
                                                &quot;{notification.post.content}&quot;
                                            </p>
                                        )}
                                        <p className="text-xs text-slate-500 mt-1">
                                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                        </p>
                                    </div>
                                    {!notification.isRead && (
                                        <div className="shrink-0 self-center">
                                            <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                                        </div>
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
