import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { BRAND_THEME_COLOR } from '@/lib/brand';
import { PlanLinksContainer } from '@/containers/PlanLinksContainer/PlanLinksContainer';
import { getSiteUrl } from '@/lib/siteUrl';
import './globals.css';

// Every response gets a per-request CSP nonce from middleware, so pages render per request.
export const dynamic = 'force-dynamic';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: 'Kiwi Citizen Planner',
  description: 'Check NZ citizenship presence requirements and find the best dates to apply.',
  applicationName: 'Kiwi Citizen Planner',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-48.png', sizes: '48x48', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Kiwi Citizen Planner',
    description: 'Check NZ citizenship presence requirements and find the best dates to apply.',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', images: ['/og-image.png'] },
};

export const viewport: Viewport = {
  themeColor: BRAND_THEME_COLOR,
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NZ" className={inter.variable}>
      <body className="min-h-screen antialiased">
        <PlanLinksContainer />
        {children}
      </body>
    </html>
  );
}
