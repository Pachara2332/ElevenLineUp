import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

interface Comment {
  id: string;
  text: string;
  createdAt: string;
  user: {
    name: string;
    username?: string | null;
    avatar?: string | null;
  };
}

interface Props {
  comments: Comment[];
}

export default function CommentList({ comments }: Props) {
  if (!comments?.length) return null;

  return (
    <div className="mt-3 space-y-2.5">
      {comments.map((c: Comment) => (
        <div key={c.id} className="flex gap-2.5">
          {c.user.avatar ? (
            <img
              src={c.user.avatar}
              alt={c.user.name}
              className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-semibold text-xs text-emerald-400 shrink-0">
              {c.user.name.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="bg-slate-950/70 rounded-lg px-3.5 py-2.5 flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <Link
                href={`/u/${c.user.username || 'unknown'}`}
                className="font-semibold text-xs text-white hover:text-emerald-400 transition-colors truncate"
              >
                {c.user.name}
              </Link>
              <span className="text-[11px] text-slate-400 shrink-0">
                {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
              </span>
            </div>

            <p className="text-slate-200 text-xs mt-1 leading-relaxed whitespace-pre-line break-words">
              {c.text}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
