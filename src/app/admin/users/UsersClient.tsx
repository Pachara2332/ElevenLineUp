'use client';

import { useState } from 'react';
import { TrashIcon } from '@heroicons/react/24/outline';

type UserData = {
    userId: string;
    email: string;
    name: string;
    role: string;
    createdAt: string;
    _count: {
        posts: number;
        comments: number;
        lineups: number;
    };
};

export default function UsersClient({ initialUsers }: { initialUsers: UserData[] }) {
    const [users, setUsers] = useState(initialUsers);
    const [isUpdating, setIsUpdating] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleRoleChange = async (userId: string, newRole: string) => {
        if (!confirm(`Change this user's role to ${newRole}?`)) return;

        setIsUpdating(true);
        setNotice(null);
        try {
            const res = await fetch('/api/admin/users', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, role: newRole }),
            });
            if (res.ok) {
                setUsers(users.map(u => u.userId === userId ? { ...u, role: newRole } : u));
                setNotice({ type: 'success', text: 'User role updated.' });
            } else {
                setNotice({ type: 'error', text: 'Failed to update role.' });
            }
        } catch {
            setNotice({ type: 'error', text: 'Error updating user.' });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDelete = async (userId: string) => {
        if (!confirm('Permanently delete this user account? This cannot be undone.')) return;

        setIsUpdating(true);
        setNotice(null);
        try {
            const res = await fetch(`/api/admin/users?id=${userId}`, { method: 'DELETE' });
            if (res.ok) {
                setUsers(users.filter(u => u.userId !== userId));
                setNotice({ type: 'success', text: 'User account deleted.' });
            } else {
                setNotice({ type: 'error', text: 'Failed to delete user.' });
            }
        } catch {
            setNotice({ type: 'error', text: 'Error deleting user.' });
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="bg-slate-900 rounded-lg border border-slate-800 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-white">Users & Permissions</h2>
                    <p className="text-slate-400 text-xs mt-0.5">Manage user roles and account status.</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-emerald-400 text-xs font-semibold tabular-nums">
                    {users.length} users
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
                            <th className="px-6 py-3 text-left">Name</th>
                            <th className="px-6 py-3 text-left">Email</th>
                            <th className="px-6 py-3 text-left">Joined</th>
                            <th className="px-6 py-3 text-right">Activity</th>
                            <th className="px-6 py-3 text-center">Role</th>
                            <th className="px-6 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                        {users.map((u) => {
                            const isAdmin = u.role === 'ADMIN';
                            return (
                                <tr key={u.userId} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="px-6 py-3.5">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-semibold text-xs text-slate-200">
                                                {u.name?.charAt(0)?.toUpperCase() || 'U'}
                                            </div>
                                            <span className="font-medium text-white text-sm">{u.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3.5 text-slate-400 text-xs">{u.email}</td>
                                    <td className="px-6 py-3.5 text-slate-400 text-xs tabular-nums">
                                        {new Date(u.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td className="px-6 py-3.5 text-right text-xs text-slate-300 tabular-nums">
                                        {u._count.posts} posts / {u._count.comments} comments / {u._count.lineups || 0} XI
                                    </td>
                                    <td className="px-6 py-3.5 text-center">
                                        <select
                                            value={u.role}
                                            onChange={(e) => handleRoleChange(u.userId, e.target.value)}
                                            disabled={isUpdating}
                                            className={`px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-950 border focus:outline-none cursor-pointer ${
                                                isAdmin
                                                    ? 'text-rose-400 border-rose-500/30'
                                                    : 'text-emerald-400 border-emerald-500/30'
                                            }`}
                                        >
                                            <option value="USER" className="bg-slate-900 text-white">USER</option>
                                            <option value="ADMIN" className="bg-slate-900 text-white">ADMIN</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-3.5 text-right">
                                        <button
                                            type="button"
                                            disabled={isUpdating}
                                            onClick={() => handleDelete(u.userId)}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-rose-500/10 hover:bg-rose-600 border border-rose-500/25 text-rose-400 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
                                        >
                                            <TrashIcon className="w-3.5 h-3.5" />
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
