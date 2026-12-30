"use client";

import { useState } from "react";
import { PencilSquareIcon, CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";

export interface Fixture {
  id: string;
  league: string;
  season: string;
  homeTeam: string;
  awayTeam: string;
  kickoff: Date | string;
  status: string;
  homeScore?: number | null;
  awayScore?: number | null;
  updatedAt?: Date | string;
}

export default function FixturesClient({
  initialFixtures,
}: {
  initialFixtures: Fixture[];
}) {
  const [fixtures, setFixtures] = useState(initialFixtures);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Fixture>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const startEditing = (f: Fixture) => {
    setEditingId(f.id);
    setForm(f);
    setNotice(null);
  };

  const handleSave = async () => {
    if (!editingId) return;
    setIsSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/fixtures", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const body = await res.json();
        setFixtures((prev) =>
          prev.map((item) => (item.id === editingId ? body.data.fixture : item)),
        );
        setEditingId(null);
        setNotice({ type: "success", text: "Fixture updated." });
      } else {
        setNotice({ type: "error", text: "Failed to update fixture." });
      }
    } catch {
      setNotice({ type: "error", text: "Error saving fixture." });
    } finally {
      setIsSaving(false);
    }
  };

  const formatDateForInput = (date: Date | string | null | undefined) => {
    if (!date) return "";
    const d = new Date(date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-800 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Schedule & Scores</h2>
          <p className="text-slate-400 text-xs mt-0.5">Update kickoff times, scores, and match status.</p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-emerald-400 text-xs font-semibold tabular-nums">
          {fixtures.length} fixtures
        </span>
      </div>

      {notice && (
        <div
          className={`mx-6 mt-4 px-3.5 py-2.5 rounded-md text-xs font-medium border ${
            notice.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/30 text-rose-300"
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm whitespace-nowrap">
          <thead className="border-b border-slate-800 font-semibold text-xs bg-slate-950/60 text-slate-400">
            <tr>
              <th className="px-6 py-3 text-left">Match</th>
              <th className="px-6 py-3 text-left">Kickoff</th>
              <th className="px-4 py-3 text-right">Home</th>
              <th className="px-4 py-3 text-right">Away</th>
              <th className="px-6 py-3 text-center">Status</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {fixtures.map((f) => {
              const isEditing = editingId === f.id;
              return (
                <tr key={f.id} className="hover:bg-slate-800/40 transition-colors">
                  {isEditing ? (
                    <>
                      <td className="px-6 py-3.5 font-semibold text-white">
                        {f.homeTeam} vs {f.awayTeam}
                      </td>
                      <td className="px-6 py-3.5">
                        <input
                          type="datetime-local"
                          value={formatDateForInput(form.kickoff)}
                          onChange={(e) => setForm({ ...form, kickoff: new Date(e.target.value) })}
                          className="input-dark text-xs py-1.5 px-2.5"
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <input
                          type="number"
                          value={form.homeScore ?? ""}
                          onChange={(e) =>
                            setForm({ ...form, homeScore: e.target.value ? +e.target.value : null })
                          }
                          className="w-16 h-8 text-center rounded-md bg-slate-950 border border-slate-700 text-white font-semibold text-xs focus:border-emerald-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <input
                          type="number"
                          value={form.awayScore ?? ""}
                          onChange={(e) =>
                            setForm({ ...form, awayScore: e.target.value ? +e.target.value : null })
                          }
                          className="w-16 h-8 text-center rounded-md bg-slate-950 border border-slate-700 text-white font-semibold text-xs focus:border-emerald-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <select
                          value={form.status || "scheduled"}
                          onChange={(e) => setForm({ ...form, status: e.target.value })}
                          className="px-2.5 py-1.5 rounded-md bg-slate-950 border border-slate-700 text-white text-xs font-medium focus:border-emerald-500 focus:outline-none"
                        >
                          <option value="scheduled">Scheduled</option>
                          <option value="live">Live</option>
                          <option value="finished">Finished</option>
                          <option value="postponed">Postponed</option>
                        </select>
                      </td>
                      <td className="px-6 py-3.5 text-right">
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
                      <td className="px-6 py-3.5 text-left">
                        <span className="font-semibold text-white">{f.homeTeam}</span>
                        <span className="text-slate-500 mx-2 text-xs">vs</span>
                        <span className="font-semibold text-white">{f.awayTeam}</span>
                      </td>
                      <td className="px-6 py-3.5 text-slate-400 text-xs tabular-nums">
                        {new Date(f.kickoff).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-emerald-400 tabular-nums">
                        {f.homeScore ?? "-"}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-emerald-400 tabular-nums">
                        {f.awayScore ?? "-"}
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${
                            f.status === "live"
                              ? "bg-rose-500/15 text-rose-400"
                              : f.status === "finished"
                                ? "bg-slate-800 text-slate-400"
                                : "bg-emerald-500/10 text-emerald-400"
                          }`}
                        >
                          {f.status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => startEditing(f)}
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
