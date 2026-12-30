'use client'
import { useState } from 'react'

interface Props {
  postId: string
  onNewComment: (comment: {
    id: string
    text: string
    createdAt: string
    user: {
      name: string
      username?: string | null
      avatar?: string | null
    }
  }) => void
}

export default function CommentBox({ postId, onNewComment }: Props) {
  const [text, setText] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async () => {
    if (!text.trim() || isSubmitting) return

    setIsSubmitting(true)
    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      })

      if (!res.ok) throw new Error('Failed to post comment')

      const comment = await res.json()
      onNewComment(comment)
      setText('')
    } catch (err) {
      console.error('Failed to post comment:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex gap-2 mt-3">
      <input
        className="flex-1 bg-slate-900/90 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 transition-colors"
        placeholder="Write a tactical comment..."
        value={text}
        onChange={(e)=>setText(e.target.value)}
        disabled={isSubmitting}
        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && submit()}
      />
      <button
        onClick={submit}
        disabled={isSubmitting || !text.trim()}
        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase text-[10px] tracking-wider px-4 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
      >
        {isSubmitting ? (
          <>
            <span className="w-3.5 h-3.5 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin"></span>
            Posting...
          </>
        ) : (
          'Reply'
        )}
      </button>
    </div>
  )
}
