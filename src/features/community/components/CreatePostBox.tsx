'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function CreatePostBox() {
    const { user } = useAuth();
    const [content, setContent] = useState('');
    const [preview, setPreview] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const queryClient = useQueryClient();

    const uploadImage = async (uploadFile: File) => {
        const formData = new FormData();
        formData.append('file', uploadFile);

        const res = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
            credentials: 'include'
        });

        if (!res.ok) throw new Error('Image upload failed');
        const data = await res.json();
        return data.url;
    };

    const createPostMutation = useMutation({
        mutationFn: async () => {
            setErrorMsg(null);
            let imageUrl = null;
            if (file) {
                imageUrl = await uploadImage(file);
            }

            const res = await fetch('/api/posts', {
                method: 'POST',
                body: JSON.stringify({ content, imageUrl }),
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });

            if (!res.ok) throw new Error('Could not publish post. Please try again.');
            return res.json();
        },
        onSuccess: () => {
            setContent('');
            setFile(null);
            setPreview(null);
            queryClient.invalidateQueries({ queryKey: ['posts'] });
        },
        onError: (err: any) => {
            setErrorMsg(err?.message || 'Failed to publish post.');
        }
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const f = e.target.files[0];
            if (!f.type.startsWith('image/')) return;
            setFile(f);
            setPreview(URL.createObjectURL(f));
        }
    };

    const removeImage = () => {
        setFile(null);
        setPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    if (!user) return null;

    return (
        <div className="bg-slate-900 p-5 rounded-lg border border-slate-800 shadow-sm">
            <div className="flex gap-3.5">
                {user.avatar ? (
                    <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
                    />
                ) : (
                    <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold text-sm shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                )}

                <div className="flex-1 min-w-0">
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Share tactical thoughts, match reactions, or squad debates..."
                        className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-md p-3.5 text-white placeholder:text-slate-500 resize-none text-sm min-h-[88px] focus:outline-none focus:ring-2 focus:ring-emerald-500/25 transition-colors"
                    />

                    {errorMsg && (
                        <p className="mt-2 text-xs text-rose-400">{errorMsg}</p>
                    )}

                    {preview && (
                        <div className="relative mt-3 rounded-md overflow-hidden max-h-[280px] inline-block border border-slate-800">
                            <img src={preview} alt="Preview" className="object-cover max-h-[280px]" />
                            <button
                                type="button"
                                onClick={removeImage}
                                aria-label="Remove image"
                                className="absolute top-2 right-2 bg-slate-950/80 text-white p-1.5 rounded-full hover:bg-slate-900 cursor-pointer"
                            >
                                <XMarkIcon className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-800">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-2 text-slate-300 hover:text-white font-medium text-xs px-3 min-h-[38px] rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                            <PhotoIcon className="w-4 h-4 text-emerald-400" />
                            <span>Attach Image</span>
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept="image/*"
                        />

                        <button
                            type="button"
                            onClick={() => createPostMutation.mutate()}
                            disabled={(!content.trim() && !file) || createPostMutation.isPending}
                            className="px-4 min-h-[38px] bg-emerald-600 hover:bg-emerald-500 text-white rounded-md font-semibold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                            {createPostMutation.isPending ? 'Publishing...' : 'Publish Post'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
