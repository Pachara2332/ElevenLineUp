'use client';

import { useState } from 'react';
import { LeagueStanding } from '@prisma/client';
import { PencilSquareIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function StandingsClient({ initialStandings }: { initialStandings: LeagueStanding[] }) {
    const [standings, setStandings] = useState(initialStandings);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<Partial<LeagueStanding>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const startEditing = (s: LeagueStanding) => {
        setEditingId(s.id);
        setForm(s);
        setNotice(null);
    };

    const handleSave = async () => {
        if (!editingId) return;
        setIsSaving(true);
        setNotice(null);
        try {
            const res = await fetch('/api/admin/standings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            if (res.ok) {
                const body = await res.json();
                setStandings((prev) => prev.map(item => item.id === editingId ? body.data.standing : item));
                setEditingId(null);
                setNotice({ type: 'success', text: 'Standing updated.' });
            } else {
                setNotice({ type: 'error', text: 'Failed to update standing.' });
            }
        } catch {
            setNotice({ type: 'error', text: 'Error saving standing.' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="bg-slate-900 rounded-lg border border-slate-800 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-white">League Standings</h2>
                    <p className="text-slate-400 text-xs mt-0.5">Adjust positions, match records, and points.</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-emerald-400 text-xs font-semibold tabular-nums">
                    {standings.length} teams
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
                            <th className="px-6 py-3 text-center">Pos</th>
                            <th className="px-6 py-3 text-left">Club</th>
                            <th className="px-3 py-3 text-right">P</th>
                            <th className="px-3 py-3 text-right">W</th>
                            <th className="px-3 py-3 text-right">D</th>
                            <th className="px-3 py-3 text-right">L</th>
                            <th className="px-3 py-3 text-right">GF</th>
                            <th className="px-3 py-3 text-right">GA</th>
                            <th className="px-3 py-3 text-right">GD</th>
                            <th className="px-6 py-3 text-right">Pts</th>
                            <th className="px-6 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                        {standings.map((s) => {
                            const isEditing = editingId === s.id;
                            const gd = (s.goalsFor || 0) - (s.goalsAgainst || 0);

                            return (
                                <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                                    {isEditing ? (
                                        <>
                                            <td className="px-6 py-3 text-center">
                                                <input type="number" value={form.position ?? ''} onChange={e => setForm({ ...form, position: +e.target.value })} className="w-12 h-8 text-center bg-slate-950 border border-slate-700 rounded-md text-white font-semibold text-xs" />
                                            </td>
                                            <td className="px-6 py-3 font-semibold text-white">{s.teamName}</td>
                                            <td className="px-3 py-3 text-right">
                                                <input type="number" value={form.played ?? ''} onChange={e => setForm({ ...form, played: +e.target.value })} className="w-12 h-8 text-center bg-slate-950 border border-slate-700 rounded-md text-white text-xs" />
                                            </td>
                                            <td className="px-3 py-3 text-right">
                                                <input type="number" value={form.won ?? ''} onChange={e => setForm({ ...form, won: +e.target.value })} className="w-12 h-8 text-center bg-slate-950 border border-slate-700 rounded-md text-white text-xs" />
                                            </td>
                                            <td className="px-3 py-3 text-right">
                                                <input type="number" value={form.drawn ?? ''} onChange={e => setForm({ ...form, drawn: +e.target.value })} className="w-12 h-8 text-center bg-slate-950 border border-slate-700 rounded-md text-white text-xs" />
                                            </td>
                                            <td className="px-3 py-3 text-right">
                                                <input type="number" value={form.lost ?? ''} onChange={e => setForm({ ...form, lost: +e.target.value })} className="w-12 h-8 text-center bg-slate-950 border border-slate-700 rounded-md text-white text-xs" />
                                            </td>
                                            <td className="px-3 py-3 text-right">
                                                <input type="number" value={form.goalsFor ?? ''} onChange={e => setForm({ ...form, goalsFor: +e.target.value })} className="w-12 h-8 text-center bg-slate-950 border border-slate-700 rounded-md text-white text-xs" />
                                            </td>
                                            <td className="px-3 py-3 text-right">
                                                <input type="number" value={form.goalsAgainst ?? ''} onChange={e => setForm({ ...form, goalsAgainst: +e.target.value })} className="w-12 h-8 text-center bg-slate-950 border border-slate-700 rounded-md text-white text-xs" />
                                            </td>
                                            <td className="px-3 py-3 text-right text-slate-400 text-xs tabular-nums">{gd}</td>
                                            <td className="px-6 py-3 text-right">
                                                <input type="number" value={form.points ?? ''} onChange={e => setForm({ ...form, points: +e.target.value })} className="w-14 h-8 text-center bg-slate-950 border border-slate-700 rounded-md text-emerald-400 font-bold text-xs" />
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        disabled={isSaving}
                                                        onClick={handleSave}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-500 transition-colors cursor-pointer"
                                                    >
                                                        <CheckIcon className="w-3.5 h-3.5" /> Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isSaving}
                                                        onClick={() => setEditingId(null)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-slate-800 text-slate-300 font-semibold text-xs hover:bg-slate-700 transition-colors cursor-pointer"
                                                    >
                                                        <XMarkIcon className="w-3.5 h-3.5" /> Cancel
                                                    </button>
                                                </div>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="px-6 py-3 text-center">
                                                <span className={`inline-flex items-center justify-center w-6 h-6 rounded font-bold text-xs tabular-nums ${
                                                    s.position <= 4 ? 'bg-emerald-500/15 text-emerald-400' : 'text-slate-400'
                                                }`}>
                                                    {s.position}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 font-medium text-white">{s.teamName}</td>
                                            <td className="px-3 py-3 text-right text-slate-400 tabular-nums">{s.played}</td>
                                            <td className="px-3 py-3 text-right text-slate-400 tabular-nums">{s.won}</td>
                                            <td className="px-3 py-3 text-right text-slate-400 tabular-nums">{s.drawn}</td>
                                            <td className="px-3 py-3 text-right text-slate-400 tabular-nums">{s.lost}</td>
                                            <td className="px-3 py-3 text-right text-slate-400 tabular-nums">{s.goalsFor}</td>
                                            <td className="px-3 py-3 text-right text-slate-400 tabular-nums">{s.goalsAgainst}</td>
                                            <td className="px-3 py-3 text-right text-slate-300 tabular-nums">{gd > 0 ? `+${gd}` : gd}</td>
                                            <td className="px-6 py-3 text-right font-bold text-emerald-400 tabular-nums">{s.points}</td>
                                            <td className="px-6 py-3 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => startEditing(s)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
                                                >
                                                    <PencilSquareIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                    Edit
                                                </button>
                                            </td>
                                        </>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
