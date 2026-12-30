'use client';

import RegisterForm from '@/features/auth/components/RegisterForm';
import { useLanguage } from '@/contexts/LanguageContext';
import AuthNavbar from '@/components/AuthNavbar';

export default function RegisterPage() {
    const { t } = useLanguage();

    return (
        <main className="auth-page-bg min-h-screen flex flex-col items-center justify-center px-4 py-16 sm:px-6 sm:py-20 relative overflow-y-auto">
            {/* Unified Auth Navbar */}
            <AuthNavbar backHref="/" backLabel={t.common.home} />

            {/* Main content */}
            <RegisterForm />
        </main>
    );
}