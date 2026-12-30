'use client';

import { useState } from 'react';
import { TrashIcon, ChatBubbleLeftIcon, HeartIcon } from '@heroicons/react/24/outline';

type PostData = {
    id: string;
    title: string;
    content: string;
    createdAt: string;
    author: {
        name: string;
        email: string;
    };
    _count: {
        comments: number;
        likes: number;
    };
};

export default function PostsClient({ initialPosts }: { initialPosts: PostData[] }) {
    const [posts, setPosts] = useState(initialPosts);
    const [isUpdating, setIsUpdating] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleDelete = async (postId: string) => {
        if (!confirm('Delete this post and all its comments?')) return;

        setIsUpdating(true);
        setNotice(null);
        try {
            const res = await fetch(`/api/admin/posts?id=${postId}`, { method: 'DELETE' });
            if (res.ok) {
                setPosts(posts.filter(p => p.id !== postId));
                setNotice({ type: 'success', text: 'Post removed.' });
            } else {
                setNotice({ type: 'error', text: 'Failed to delete post.' });
            }
        } catch {
            setNotice({ type: 'error', text: 'Error deleting post.' });
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="bg-slate-900 rounded-lg border border-slate-800 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-white">Community Moderation</h2>
                    <p className="text-slate-400 text-xs mt-0.5">Review and remove flagged or off-topic posts.</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-emerald-400 text-xs font-semibold tabular-nums">
                    {posts.length} posts
                </span>
            </div>

            {notice && (
                <div
                    className={`mx-6 mt-4 px-3.5 py-2.5 rounded-md text-xs font-medium border ${
                        notice.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                    }`}
                >
                    {notice.text}
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="min-w-full text-sm whitespace-nowrap">
                    <thead className="border-b border-slate-800 font-semibold text-xs bg-slate-950/60 text-slate-400">
                        <tr>
                            <th className="px-6 py-3 text-left">Post</th>
                            <th className="px-6 py-3 text-left">Author</th>
                            <th className="px-6 py-3 text-left">Date</th>
                            <th className="px-6 py-3 text-right">Engagement</th>
                            <th className="px-6 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                        {posts.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-800/40 transition-colors whitespace-normal">
                                <td className="px-6 py-3.5 max-w-sm">
                                    <div className="font-semibold text-white text-sm mb-0.5 line-clamp-1">{p.title}</div>
                                    <div className="text-slate-400 text-xs line-clamp-2 leading-relaxed">{p.content}</div>
                                </td>
                                <td className="px-6 py-3.5">
                                    <div className="font-medium text-white text-sm">{p.author.name}</div>
                                    <div className="text-slate-400 text-xs">{p.author.email}</div>
                                </td>
                                <td className="px-6 py-3.5 whitespace-nowrap text-slate-400 text-xs tabular-nums">
                                    {new Date(p.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                </td>
                                <td className="px-6 py-3.5 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center gap-3 text-xs text-slate-300 tabular-nums">
                                        <span className="inline-flex items-center gap-1">
                                            <HeartIcon className="w-3.5 h-3.5 text-slate-400" />
                                            {p._count.likes}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <ChatBubbleLeftIcon className="w-3.5 h-3.5 text-slate-400" />
                                            {p._count.comments}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-3.5 text-right whitespace-nowrap">
                                    <button
                                        type="button"
                                        disabled={isUpdating}
                                        onClick={() => handleDelete(p.id)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-rose-500/10 hover:bg-rose-600 border border-rose-500/25 text-rose-400 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
                                    >
                                        <TrashIcon className="w-3.5 h-3.5" />
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
