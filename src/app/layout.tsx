import type { Metadata } from 'next';
import './globals.css';
import AppProviders from '@/components/providers/AppProviders';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeProvider } from '@/contexts/ThemeContext';

export const metadata: Metadata = {
    title: 'Eleven LineUp',
    description: 'Build your dream Premier League lineup',
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('elevenlineup-theme');
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" data-theme="dark" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&family=Noto+Sans+Thai:wght@100..900&display=swap" rel="stylesheet" />
            </head>
            <body className="antialiased min-h-screen">
                <ThemeProvider>
                    <LanguageProvider>
                        <AppProviders>{children}</AppProviders>
                    </LanguageProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
