import type { Metadata } from 'next';
import './globals.css';
import ThemeProvider from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: { default: 'DODO Digital — Book Advertising Media', template: '%s | DODO Digital' },
  description: 'The smartest way to discover, book, and manage advertising media — billboards, LED screens, airport ads, and more.',
  keywords: ['advertising', 'media booking', 'billboard', 'OOH', 'outdoor advertising', 'India'],
  openGraph: {
    siteName: 'DODO Digital',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

