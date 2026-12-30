"use client";

import LineupBuilder from "@/features/lineup/components/LineupBuilder";
import DashboardHeader from "@/components/dashboard/DashboardHeader";

export default function LineupsPage() {
    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <DashboardHeader />

            <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 pb-16 space-y-6">
                <section className="bg-slate-900 rounded-lg p-6 border border-slate-800 shadow-sm">
                    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                        Squad Builder
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Arrange your starting XI, switch formations, and save or export your lineup.
                    </p>
                </section>

                <LineupBuilder />
            </main>
        </div>
    );
}
