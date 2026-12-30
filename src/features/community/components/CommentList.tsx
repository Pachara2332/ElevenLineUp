import { formatDistanceToNow } from 'date-fns'
import Link from 'next/link'

interface Comment {
  id: string
  text: string
  createdAt: string
  user: {
    name: string
    username?: string | null
    avatar?: string | null
  }
}

interface Props {
  comments: Comment[]
}

export default function CommentList({ comments }: Props) {
  if (!comments?.length) return null

  return (
    <div className="mt-3 space-y-3">
      {comments.map((c: Comment) => (
        <div key={c.id} className="flex gap-3">
          {c.user.avatar ? (
            <img
              src={c.user.avatar}
              alt={c.user.name}
              className="w-8 h-8 rounded-full object-cover border border-emerald-200"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-emerald-200 flex items-center justify-center font-bold text-emerald-800">
              {c.user.name.charAt(0)}
            </div>
          )}

          <div className="bg-slate-900/90 border border-white/10 rounded-2xl px-4 py-3 shadow-sm flex-1">
            <div className="flex items-center justify-between">
              <Link href={`/u/${c.user.username || 'unknown'}`} className="font-semibold text-xs text-white hover:text-emerald-400 hover:underline">
                {c.user.name}
              </Link>
              <div className="text-[10px] text-slate-400">
                {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
              </div>
            </div>

            <p className="text-slate-200 text-xs mt-1 leading-relaxed">{c.text}</p>
          </div>

        </div>
      ))}

    </div>
  )
}

