'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeftIcon, ArrowPathIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '@/contexts/LanguageContext';
import AuthNavbar from '@/components/AuthNavbar';

function ResetPasswordForm() {
    const { t } = useLanguage();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (!token) {
            setError('Invalid or missing token');
            return;
        }

        setLoading(true);
        setMessage('');
        setError('');

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Something went wrong');
            } else {
                setMessage('Password reset successful! Redirecting to login...');
                setTimeout(() => {
                    router.push('/login');
                }, 2000);
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="glass-panel-dark p-8 rounded-lg text-center max-w-sm w-full animate-in fade-in duration-500">
                <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/25 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ExclamationTriangleIcon className="w-6 h-6 text-rose-400" />
                </div>
                <h1 className="text-xl font-bold text-white mb-2 tracking-tight">Invalid Token</h1>
                <p className="text-white/40 text-sm mb-6">
                    The reset link is invalid or has expired. Please request a new one.
                </p>
                <Link 
                    href="/login" 
                    className="inline-flex items-center gap-2 text-[#10b981] font-semibold text-sm hover:underline transition-colors"
                >
                    <ChevronLeftIcon className="w-4 h-4" />
                    {t.auth.back_to_login}
                </Link>
            </div>
        )
    }

    return (
        <div className="glass-panel-dark max-w-sm w-full mx-auto p-8 rounded-lg relative z-10 animate-in fade-in duration-500">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-white mb-1 tracking-tight">
                    {t.auth.reset_password_title}
                </h1>
                <p className="text-white/40 text-sm">
                    {t.auth.reset_password_subtitle}
                </p>
            </div>

            {message && (
                <div className="mb-5 p-3 rounded-md bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2.5">
                    <CheckCircleIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-emerald-300 text-xs font-medium">{message}</span>
                </div>
            )}

            {error && (
                <div className="mb-5 p-3 rounded-md bg-rose-500/10 border border-rose-500/25 flex items-center gap-2.5">
                    <ExclamationTriangleIcon className="w-4 h-4 text-rose-400 shrink-0" />
                    <span className="text-rose-300 text-xs font-medium">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <label className="label-dark px-1 !mb-0">{t.auth.password}</label>
                    <div className="relative group">
                        <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full input-dark pl-4"
                            placeholder="••••••••"
                            required
                            minLength={6}
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <label className="label-dark px-1 !mb-0">{t.auth.confirm_password}</label>
                    <div className="relative group">
                        <input
                            type={showPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full input-dark pl-4"
                            placeholder="••••••••"
                            required
                            minLength={6}
                            disabled={loading}
                        />
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-white/40 hover:text-[#10b981] font-medium self-end transition-colors"
                >
                    {showPassword ? 'Hide Password' : 'Show Password'}
                </button>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center bg-[#10b981] hover:bg-[#059669] text-white py-3 px-6 rounded-md text-sm font-semibold transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <span className="flex items-center gap-3">
                                <ArrowPathIcon className="animate-spin h-5 w-5 text-white" />
                                {t.common.loading}
                            </span>
                        ) : (
                            t.auth.reset_password_title
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function ResetPasswordPage() {
    const { t } = useLanguage();

    return (
        <main className="auth-page-bg min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
            {/* Unified Auth Navbar */}
            <AuthNavbar backHref="/login" backLabel={t.auth.back_to_login} />

            <Suspense fallback={<div className="text-[#10b981] font-black text-xl animate-pulse tracking-widest uppercase">Initializing Reset...</div>}>
                <ResetPasswordForm />
            </Suspense>
        </main>
    );
}

