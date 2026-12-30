'use client';

import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Link from 'next/link';
import { EyeIcon, EyeSlashIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

export default function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { login, isLoading, error } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await login(email, password);
    };

    return (
        <div className="bg-slate-900 border border-slate-800 max-w-sm w-full mx-auto p-6 sm:p-8 rounded-lg shadow-sm">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white tracking-tight mb-1">Welcome Back</h2>
                <p className="text-slate-400 text-sm">Sign in to manage your squad</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                    <label className="label-dark">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full input-dark"
                        placeholder="manager@elevenlineup.com"
                        required
                        disabled={isLoading}
                        autoComplete="email"
                    />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label className="label-dark !mb-0">Password</label>
                        <Link
                            href="/auth/forgot-password"
                            className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                            Forgot password?
                        </Link>
                    </div>
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full input-dark pr-10"
                            placeholder="••••••••"
                            required
                            disabled={isLoading}
                            autoComplete="current-password"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                            {showPassword ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs font-medium">
                        {error instanceof Error ? error.message : 'Login failed'}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary-green w-full mt-1 disabled:opacity-50 cursor-pointer"
                >
                    {isLoading ? (
                        <span className="inline-flex items-center gap-2">
                            <ArrowPathIcon className="animate-spin h-4 w-4 text-white" />
                            Signing In...
                        </span>
                    ) : 'Sign In'}
                </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-800 text-center">
                <p className="text-slate-400 text-xs sm:text-sm">
                    Don&apos;t have an account?{' '}
                    <Link href="/register" className="text-emerald-400 font-semibold hover:text-emerald-300 transition-colors">
                        Register here
                    </Link>
                </p>
            </div>
        </div>
    );
}
