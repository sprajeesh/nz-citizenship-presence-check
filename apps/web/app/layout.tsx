import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

// Every response gets a per-request CSP nonce from middleware, so pages render per request.
export const dynamic = 'force-dynamic';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: 'Kiwi Citizen Planner',
  description: 'Check NZ citizenship presence requirements and find the best dates to apply.',
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NZ" className={inter.variable}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
