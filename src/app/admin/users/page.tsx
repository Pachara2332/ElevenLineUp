import prisma from '@/lib/prisma';
import UsersClient from './UsersClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
    let users: any[] = [];
    try {
        users = await prisma.user.findMany({
            select: {
                userId: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
                _count: {
                    select: {
                        posts: true,
                        comments: true,
                        lineups: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    } catch {
        users = [];
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black font-brand uppercase tracking-tight text-white mb-2">
                    User <span className="text-purple-400">Administration</span>
                </h1>
                <p className="text-white/60 text-sm font-medium">
                    Audit manager accounts, assign administrator privileges, or revoke access.
                </p>
            </div>
            {/* Serialize dates for Client Component */}
            <UsersClient initialUsers={JSON.parse(JSON.stringify(users))} />
        </div>
    );
}
