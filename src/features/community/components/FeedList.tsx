'use client';

import CommentBox from './CommentBox';
import CommentList from './CommentList';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { HandThumbUpIcon, ChatBubbleLeftIcon, BellIcon } from '@heroicons/react/24/outline';
import { HandThumbUpIcon as HandThumbUpIconSolid } from '@heroicons/react/24/solid';
import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import clsx from 'clsx';
import Link from 'next/link';
import io from 'socket.io-client';
import FollowButton from '@/components/community/FollowButton';

interface Post {
    id: string;
    content: string;
    imageUrl: string | null;
    createdAt: string;
    likeCount: number;
    commentCount: number;
    currentUserLiked: boolean;
    finalScore: number;
    author: {
        userId?: string;
        name: string;
        username?: string | null;
        avatar?: string | null;
    };
    team?: {
        name: string;
        logo: string;
    } | null;
    comments?: Comment[];
}

interface Comment {
    id: string;
    text: string;
    createdAt: string;
    user: {
        name: string;
        username?: string | null;
        avatar?: string | null;
    };
}

async function fetchPosts() {
    const res = await fetch('/api/community/feed');
    if (!res.ok) throw new Error('Failed to fetch posts');
    const json = await res.json();
    const posts = json.data?.items ?? [];
    return Array.isArray(posts) ? (posts as Post[]) : [];
}

export default function FeedList() {
    const { user } = useAuth();
    const { data: posts, isLoading, isError, refetch } = useQuery({
        queryKey: ['posts'],
        queryFn: fetchPosts,
    });
    const [realtimePosts, setRealtimePosts] = useState<Post[]>([]);
    const [newPostToast, setNewPostToast] = useState<Post | null>(null);

    useEffect(() => {
        const socket = io({ path: '/socket.io' });

        socket.on('connect', () => {
            socket.emit('join', 'feed');
        });

        socket.on('new_post', (post: Post) => {
            setRealtimePosts(prev => {
                if (prev.find(p => p.id === post.id) || posts?.find(p => p.id === post.id)) {
                    return prev;
                }
                return [post, ...prev];
            });
            if (post.author.userId !== user?.userId) {
                setNewPostToast(post);
                window.setTimeout(() => setNewPostToast(current => (current?.id === post.id ? null : current)), 4800);
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [posts, user?.userId]);

    const allPosts = [...(realtimePosts || []), ...(posts || [])];
    const uniquePosts = Array.from(new Map(allPosts.map(p => [p.id, p])).values());

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="bg-slate-900 p-5 rounded-lg border border-slate-800 animate-pulse space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-slate-800" />
                            <div className="space-y-1.5">
                                <div className="h-3.5 w-28 bg-slate-800 rounded" />
                                <div className="h-2.5 w-20 bg-slate-800/70 rounded" />
                            </div>
                        </div>
                        <div className="h-4 bg-slate-800/70 rounded w-full" />
                        <div className="h-4 bg-slate-800/70 rounded w-4/5" />
                    </div>
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="text-center py-10 px-4 bg-slate-900 rounded-lg border border-slate-800 space-y-3">
                <p className="text-sm text-rose-400">Could not load community feed.</p>
                <button
                    type="button"
                    onClick={() => refetch()}
                    className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!uniquePosts || uniquePosts.length === 0) {
        return (
            <div className="text-center py-12 px-4 bg-slate-900 rounded-lg border border-slate-800">
                <ChatBubbleLeftIcon className="w-8 h-8 text-slate-500 mx-auto mb-2.5" />
                <h3 className="text-base font-bold text-white mb-1">No posts yet</h3>
                <p className="text-slate-400 text-xs">Be the first to share a tactical thought or match reaction above.</p>
            </div>
        );
    }

    return (
        <>
            <NewPostToast post={newPostToast} onClose={() => setNewPostToast(null)} />
            <div className="space-y-4">
                {uniquePosts.map(post => (
                    <PostCard key={post.id} post={post} currentUserId={user?.userId} />
                ))}
            </div>
        </>
    );
}

function NewPostToast({ post, onClose }: { post: Post | null; onClose: () => void }) {
    if (!post) return null;

    return (
        <button
            type="button"
            onClick={() => {
                document.getElementById(`post-${post.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                onClose();
            }}
            className="fixed left-1/2 top-20 z-50 w-[min(92vw,26rem)] -translate-x-1/2 rounded-lg border border-emerald-500/30 bg-slate-900 px-4 py-3 text-left shadow-md text-white cursor-pointer"
        >
            <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <BellIcon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-emerald-400">New post from {post.author.name}</p>
                    <p className="truncate text-xs text-slate-300 mt-0.5">{post.content || 'Shared an image'}</p>
                </div>
            </div>
        </button>
    );
}

function PostCard({ post, currentUserId }: { post: Post; currentUserId?: string }) {
    const [showComments, setShowComments] = useState(false);
    const [liked, setLiked] = useState(post.currentUserLiked);
    const [likesCount, setLikesCount] = useState(post.likeCount);
    const [liveComments, setLiveComments] = useState<Comment[]>([]);
    const baseComments = post.comments || [];
    const comments = [
        ...baseComments,
        ...liveComments.filter(comment => !baseComments.some(existing => existing.id === comment.id)),
    ];
    const calculatedCommentCount = Math.max(post.commentCount, comments.length);

    useEffect(() => {
        if (!showComments) return;

        const socket = io({ path: '/socket.io' });

        socket.on('connect', () => {
            socket.emit('join', `post-${post.id}`);
        });

        socket.on('new_comment', (comment: Comment) => {
            setLiveComments(prev => {
                if (prev.find(c => c.id === comment.id)) return prev;
                return [...prev, comment];
            });
        });

        return () => {
            socket.disconnect();
        };
    }, [post.id, showComments]);

    const toggleLike = async () => {
        if (!currentUserId) return;

        setLiked(!liked);
        setLikesCount(prev => (liked ? prev - 1 : prev + 1));

        try {
            await fetch(`/api/posts/${post.id}/like`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });
        } catch {
            setLiked(!liked);
            setLikesCount(prev => (liked ? prev - 1 : prev + 1));
        }
    };

    const isOwnPost = currentUserId && post.author.userId === currentUserId;

    return (
        <article id={`post-${post.id}`} className="bg-slate-900 scroll-mt-24 p-5 rounded-lg border border-slate-800 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                    {post.author.avatar ? (
                        <img
                            src={post.author.avatar}
                            alt={post.author.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
                        />
                    ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold text-xs shrink-0">
                            {post.author.name.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div className="min-w-0">
                        <Link
                            href={`/u/${post.author.username || 'unknown'}`}
                            className="font-semibold text-white hover:text-emerald-400 transition-colors text-sm block truncate"
                        >
                            {post.author.name}
                        </Link>
                        <div className="text-xs text-slate-400">
                            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                        </div>
                    </div>
                </div>

                {!isOwnPost && post.author.userId && (
                    <FollowButton targetUserId={post.author.userId} initialIsFollowing={false} />
                )}
            </div>

            <p className="text-slate-200 mb-3.5 whitespace-pre-line break-words text-sm leading-relaxed">
                {post.content}
            </p>

            {post.imageUrl && (
                <div className="rounded-md overflow-hidden mb-3.5 border border-slate-800">
                    <img src={post.imageUrl} alt="Post attachment" className="w-full max-h-[480px] object-cover" />
                </div>
            )}

            <div className="flex items-center gap-5 pt-3 border-t border-slate-800">
                <button
                    type="button"
                    onClick={toggleLike}
                    className={clsx(
                        'inline-flex items-center gap-1.5 font-medium text-xs transition-colors cursor-pointer',
                        liked ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
                    )}
                >
                    {liked ? <HandThumbUpIconSolid className="w-4 h-4 text-emerald-400" /> : <HandThumbUpIcon className="w-4 h-4" />}
                    <span className="tabular-nums">{likesCount}</span>
                </button>

                <button
                    type="button"
                    onClick={() => setShowComments(prev => !prev)}
                    className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white font-medium text-xs transition-colors cursor-pointer"
                >
                    <ChatBubbleLeftIcon className="w-4 h-4" />
                    <span className="tabular-nums">{calculatedCommentCount} comments</span>
                </button>
            </div>

            {showComments && (
                <div className="mt-3 pt-3 border-t border-slate-800">
                    <CommentList comments={comments} />
                    <CommentBox
                        postId={post.id}
                        onNewComment={c => {
                            setLiveComments(prev => {
                                if (prev.find(existing => existing.id === c.id)) return prev;
                                return [...prev, c];
                            });
                        }}
                    />
                </div>
            )}
        </article>
    );
}
