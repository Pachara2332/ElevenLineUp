'use client';
import CommentBox from './CommentBox';
import CommentList from './CommentList';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { HandThumbUpIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';
import { HandThumbUpIcon as HandThumbUpIconSolid, SparklesIcon } from '@heroicons/react/24/solid';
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
    comments?: Comment[]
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
    console.log('API response:', json); // ดูว่าคืนค่าอะไรมา
    const posts = json.data?.items ?? [];
    return Array.isArray(posts) ? (posts as Post[]) : [];
}

export default function FeedList() {
    const { user } = useAuth();
    const { data: posts, isLoading } = useQuery({
        queryKey: ['posts'],
        queryFn: fetchPosts,
    });
    const [realtimePosts, setRealtimePosts] = useState<Post[]>([]);
    const [newPostToast, setNewPostToast] = useState<Post | null>(null);

    // Socket.IO for real-time new posts
    useEffect(() => {
        const socket = io({
            path: '/socket.io',
        });

        socket.on('connect', () => {
            console.log('Feed socket connected:', socket.id);
            // Join global feed room
            socket.emit('join', 'feed');
        });

        // Listen for new posts
        socket.on('new_post', (post: Post) => {
            console.log('Received new post:', post);
            setRealtimePosts(prev => {
                // Avoid duplicates
                if (prev.find(p => p.id === post.id) || posts?.find(p => p.id === post.id)) {
                    return prev;
                }
                return [post, ...prev];
            });
            if (post.author.userId !== user?.userId) {
                setNewPostToast(post);
                window.setTimeout(() => setNewPostToast(current => current?.id === post.id ? null : current), 4800);
            }
        });

        socket.on('connect_error', (err) => {
            console.error('Feed socket error:', err);
        });

        return () => {
            console.log('Disconnecting feed socket');
            socket.disconnect();
        };
    }, [posts, user?.userId]);

    // Combine fetched posts with real-time posts and deduplicate by ID
    const allPosts = [...(realtimePosts || []), ...(posts || [])];
    const uniquePosts = Array.from(new Map(allPosts.map(p => [p.id, p])).values());

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="glass-panel-dark p-6 rounded-xl border border-white/5 animate-pulse">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-white/10"></div>
                            <div>
                                <div className="h-4 w-32 bg-white/10 rounded mb-2"></div>
                                <div className="h-3 w-20 bg-white/5 rounded"></div>
                            </div>
                        </div>
                        <div className="space-y-3 mb-6">
                            <div className="h-4 bg-white/5 rounded w-full"></div>
                            <div className="h-4 bg-white/5 rounded w-5/6"></div>
                        </div>
                        <div className="flex items-center gap-6 pt-4 border-t border-white/5">
                            <div className="h-6 w-12 bg-white/5 rounded"></div>
                            <div className="h-6 w-24 bg-white/5 rounded"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (!uniquePosts || uniquePosts.length === 0) {
        return (
            <div className="text-center py-16 px-4 glass-panel-dark rounded-xl border-dashed border border-emerald-500/20">
                <div className="text-4xl mb-3 opacity-60">🏟️</div>
                <h3 className="text-lg font-black font-brand text-white mb-1">The Stadium Stands Are Quiet...</h3>
                <p className="text-emerald-400 font-medium text-xs">Be the first manager to publish tactical thoughts!</p>
            </div>
        );
    }

    return (
        <>
            <NewPostToast post={newPostToast} onClose={() => setNewPostToast(null)} />
            <div className="space-y-4">
                {uniquePosts?.map(post => (
                    <PostCard key={post.id} post={post} currentUserId={user?.userId} />
                ))}
            </div>
        </>
    );
}

function NewPostToast({ post, onClose }: { post: Post | null, onClose: () => void }) {
    if (!post) return null;

    return (
        <button
            onClick={() => {
                document.getElementById(`post-${post.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                onClose();
            }}
            className="fixed left-1/2 top-20 z-50 w-[min(92vw,28rem)] -translate-x-1/2 rounded-xl border border-emerald-500/30 bg-slate-900/95 px-4 py-3 text-left shadow-lg shadow-black/60 backdrop-blur-xl text-white cursor-pointer"
        >
            <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-slate-950 font-bold">
                    <SparklesIcon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-black uppercase tracking-wide text-emerald-400">New Community Post</p>
                    <p className="truncate text-sm font-bold text-white">{post.author.name} just posted</p>
                    <p className="truncate text-xs text-slate-400">{post.content || 'Shared a photo'}</p>
                </div>
            </div>
        </button>
    );
}

function PostCard({ post, currentUserId }: { post: Post, currentUserId?: string }) {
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

    // Socket.IO for real-time comments
    useEffect(() => {
        if (!showComments) return;

        const socket = io({
            path: '/socket.io',
        });

        socket.on('connect', () => {
            socket.emit('join', `post-${post.id}`);
        });

        socket.on('new_comment', (comment: Comment) => {
            setLiveComments(prev => {
                if (prev.find(c => c.id === comment.id)) {
                    return prev;
                }
                return [...prev, comment];
            });
        });

        socket.on('connect_error', (err) => {
            console.error('Socket connection error:', err);
        });

        return () => {
            socket.disconnect();
        };
    }, [post.id, showComments]);

    const toggleLike = async () => {
        if (!currentUserId) return;

        // Optimistic update
        setLiked(!liked);
        setLikesCount(prev => liked ? prev - 1 : prev + 1);

        try {
            await fetch(`/api/posts/${post.id}/like`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
        } catch (error) {
            setLiked(!liked);
            setLikesCount(prev => liked ? prev - 1 : prev + 1);
        }
    };

    const isOwnPost = currentUserId && post.author.userId === currentUserId;

    return (
        <article id={`post-${post.id}`} className="glass-panel-dark scroll-mt-28 p-5 sm:p-6 rounded-xl border border-white/10 shadow-sm">
            <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-3">
                    {post.author.avatar ? (
                        <img
                            src={post.author.avatar}
                            alt={post.author.name}
                            className="w-9 h-9 rounded-full object-cover border border-emerald-500/30"
                        />
                    ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-800 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xs">
                            {post.author.name.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div>
                        <Link href={`/u/${post.author.username || 'unknown'}`} className="font-bold text-white hover:text-emerald-400 transition-colors text-xs sm:text-sm">
                            {post.author.name}
                        </Link>
                        <div className="text-[10px] text-slate-400 font-mono">
                            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                        </div>
                    </div>
                </div>

                {!isOwnPost && post.author.userId && (
                    <FollowButton targetUserId={post.author.userId} initialIsFollowing={false} />
                )}
            </div>

            <p className="text-slate-200 mb-3.5 whitespace-pre-line break-words text-sm leading-relaxed">{post.content}</p>

            {post.imageUrl && (
                <div className="rounded-lg overflow-hidden mb-3.5 border border-white/10">
                    <img src={post.imageUrl} alt="Post content" className="w-full max-h-[500px] object-cover" />
                </div>
            )}

            <div className="flex items-center gap-6 pt-3 border-t border-white/10">
                <button
                    onClick={toggleLike}
                    className={clsx(
                        "flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer group",
                        liked ? "text-emerald-400" : "text-slate-400 hover:text-white"
                    )}
                >
                    {liked ? <HandThumbUpIconSolid className="w-4 h-4 text-emerald-400" /> : <HandThumbUpIcon className="w-4 h-4" />}
                    <span>{likesCount}</span>
                </button>

                <button
                    onClick={() => setShowComments(prev => !prev)}
                    className="flex items-center gap-1.5 text-slate-400 hover:text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                    <ChatBubbleLeftIcon className="w-4 h-4" />
                    <span>{calculatedCommentCount} Comments</span>
                </button>
            </div>

            {/* comments section */}
            {showComments && (
                <div className="mt-3 pt-3 border-t border-white/5 transition-all">
                    <CommentList comments={comments} />

                    <CommentBox
                        postId={post.id}
                        onNewComment={(c) => {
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
