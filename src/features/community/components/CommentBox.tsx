'use client';

import { useState } from 'react';

interface Props {
  postId: string;
  onNewComment: (comment: {
    id: string;
    text: string;
    createdAt: string;
    user: {
      name: string;
      username?: string | null;
      avatar?: string | null;
    };
  }) => void;
}

export default function CommentBox({ postId, onNewComment }: Props) {
  const [text, setText] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    if (!text.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
      });

      if (!res.ok) throw new Error('Failed to post comment');

      const comment = await res.json();
      onNewComment(comment);
      setText('');
    } catch (err) {
      console.error('Failed to post comment:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex gap-2 mt-3">
      <input
        className="flex-1 input-dark text-xs py-2"
        placeholder="Write a comment..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={isSubmitting}
        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && submit()}
      />
      <button
        type="button"
        onClick={submit}
        disabled={isSubmitting || !text.trim()}
        className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 min-h-[38px] rounded-md disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
      >
        {isSubmitting ? 'Posting...' : 'Reply'}
      </button>
    </div>
  );
}
