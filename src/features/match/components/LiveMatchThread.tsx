'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import io, { Socket } from 'socket.io-client';
import { formatDistanceToNow } from 'date-fns';
import { PaperAirplaneIcon } from '@heroicons/react/24/outline';

type MatchMessage = {
    id: string;
    content: string;
    createdAt: string;
    userId: string;
    user: {
        name: string;
        avatar: string | null;
    };
};

export default function LiveMatchThread({ fixtureId }: { fixtureId: string }) {
    const { user } = useAuth();
    const [messages, setMessages] = useState<MatchMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(true);
    const [, setSocket] = useState<Socket | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => scrollToBottom(), [messages]);

    useEffect(() => {
        if (!user) return;

        let isMounted = true;
        fetch(`/api/match/${fixtureId}/thread`)
            .then(r => r.json())
            .then(data => {
                if (data.success && isMounted) {
                    setMessages(data.messages);
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        const newSocket = io('/match', { path: '/socket.io' });
        setSocket(newSocket);

        newSocket.on('connect', () => {
            newSocket.emit('join_match', fixtureId);
        });

        newSocket.on('new_message', (msg: MatchMessage) => {
            if (isMounted) {
                setMessages(prev => [...prev, msg]);
            }
        });

        return () => {
            isMounted = false;
            newSocket.disconnect();
        };
    }, [user, fixtureId]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim() || !user) return;

        const content = inputText.trim();
        setInputText('');

        try {
            await fetch(`/api/match/${fixtureId}/thread`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content })
            });
        } catch {
            setInputText(content);
        }
    };

    if (!user) {
        return (
            <div className="text-center p-6 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 text-sm">
                Please log in to join the live match chat.
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[480px] max-h-[70vh] bg-slate-900 rounded-lg shadow-sm overflow-hidden border border-slate-800">
            <div className="bg-slate-950 px-4 py-3 text-white flex justify-between items-center border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-soft-pulse" />
                    <div>
                        <h2 className="font-semibold text-sm text-white">Live Match Chat</h2>
                        <p className="text-xs text-slate-400">{messages.length} messages</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-950/40 custom-scrollbar">
                {loading ? (
                    <div className="space-y-3 py-4">
                        <div className="h-10 w-2/3 bg-slate-800 rounded-md animate-pulse" />
                        <div className="h-10 w-1/2 bg-slate-800 rounded-md animate-pulse ml-auto" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-slate-400 text-sm py-12">
                        <p className="font-medium text-slate-300">No messages yet</p>
                        <p className="text-xs text-slate-500 mt-1">Be the first to share a reaction for this match.</p>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isMe = msg.userId === user.userId;
                        let showTime = index === 0;
                        if (index > 0 && messages[index - 1]) {
                            const prevTime = new Date(messages[index - 1].createdAt).getTime();
                            const currTime = new Date(msg.createdAt).getTime();
                            if (currTime - prevTime > 1000 * 60 * 5) showTime = true;
                        }

                        return (
                            <div key={msg.id} className="flex flex-col">
                                {showTime && (
                                    <span className="text-[11px] text-center text-slate-500 mb-2">
                                        {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                                    </span>
                                )}
                                <div className={`flex gap-2 max-w-[85%] ${isMe ? 'self-end flex-row-reverse' : 'self-start'}`}>
                                    {!isMe && (
                                        <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold shrink-0 text-xs">
                                            {msg.user.avatar ? (
                                                <img src={msg.user.avatar} alt={msg.user.name} className="w-full h-full rounded-full object-cover" />
                                            ) : (
                                                msg.user.name.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                    )}

                                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                        {!isMe && <span className="text-[11px] text-slate-400 mb-0.5">{msg.user.name}</span>}
                                        <div
                                            className={`px-3.5 py-2 rounded-lg text-sm whitespace-pre-line break-words ${
                                                isMe
                                                    ? 'bg-emerald-600 text-white'
                                                    : 'bg-slate-800 text-slate-200'
                                            }`}
                                        >
                                            {msg.content}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-3 bg-slate-950 border-t border-slate-800">
                <form onSubmit={sendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Write a message..."
                        className="flex-1 input-dark text-sm py-2"
                        maxLength={300}
                    />
                    <button
                        type="submit"
                        disabled={!inputText.trim()}
                        aria-label="Send message"
                        className="w-10 h-10 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer shrink-0"
                    >
                        <PaperAirplaneIcon className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
}
