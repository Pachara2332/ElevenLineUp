import { redirect } from 'next/navigation';
import { checkAdmin } from '@/lib/admin-auth';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
        redirect('/');
    }

    return (
        <div className="flex min-h-screen bg-slate-950 font-outfit text-white relative">
            <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/20 via-slate-950 to-slate-950 -z-10" />
            <AdminSidebar />

            {/* Main Content */}
            <main className="flex-1 p-8 lg:p-12 overflow-auto text-slate-100">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
