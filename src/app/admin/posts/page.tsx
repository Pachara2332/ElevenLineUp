import prisma from '@/lib/prisma';
import PostsClient from './PostsClient';

export const dynamic = 'force-dynamic';

export default async function AdminPostsPage() {
    let posts: any[] = [];
    try {
        posts = await prisma.post.findMany({
            include: {
                author: {
                    select: { name: true, email: true }
                },
                _count: {
                    select: { comments: true, likes: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    } catch {
        posts = [];
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black font-brand uppercase tracking-tight text-white mb-2">
                    Community <span className="text-red-400">Moderation</span>
                </h1>
                <p className="text-white/60 text-sm font-medium">
                    Review user feed submissions, monitor discussions, and enforce community guidelines.
                </p>
            </div>

            {/* Serialize dates for Client Component */}
            <PostsClient initialPosts={JSON.parse(JSON.stringify(posts))} />
        </div>
    );
}
