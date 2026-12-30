"use client";

import LineupBuilder from "@/features/lineup/components/LineupBuilder";
import DashboardHeader from "@/components/dashboard/DashboardHeader";

export default function LineupsPage() {
    return (
        <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
            <div 
                className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 pointer-events-none -z-10"
                style={{ backgroundImage: 'url("/images/stadium-hero.png")' }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/95 to-slate-950 pointer-events-none -z-10" />

            <DashboardHeader />

            <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12">
                <header className="mb-6 text-center">
                    <h1 className="text-3xl md:text-5xl font-black font-brand text-white uppercase tracking-tight drop-shadow-sm mb-1">
                        SQUAD <span className="text-[#10b981]">BUILDER</span>
                    </h1>
                    <p className="text-white/60 font-medium text-sm md:text-base">
                        Deploy your tactical vision and master the pitch
                    </p>
                </header>

                <LineupBuilder />
            </div>
        </div>
    );
}
