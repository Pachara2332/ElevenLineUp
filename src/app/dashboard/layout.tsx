import DashboardHeader from '@/components/dashboard/DashboardHeader';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-slate-950 text-white selection:bg-emerald-600 selection:text-white">
            <DashboardHeader />
            <main>
                {children}
            </main>
        </div>
    );
}
