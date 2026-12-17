import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { BRAND_DESCRIPTION, BRAND_NAME, BRAND_THEME_COLOR } from '@/lib/brand';
import { PlanLinksContainer } from '@/containers/PlanLinksContainer/PlanLinksContainer';
import { OG_IMAGE_ALT, SITE_TITLE } from '@/lib/seo';
import { getSiteUrl } from '@/lib/siteUrl';
import './globals.css';

// Every response gets a per-request CSP nonce from middleware, so pages render per request.
export const dynamic = 'force-dynamic';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
});
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: `${SITE_TITLE} | ${BRAND_NAME}`, template: `%s | ${BRAND_NAME}` },
  description: BRAND_DESCRIPTION,
  applicationName: BRAND_NAME,
  keywords: [
    'NZ citizenship',
    'citizenship by grant',
    'physical presence',
    '1350 days',
    '240 days',
    'presence calculator',
    'Immigration New Zealand',
  ],
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION },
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
    title: `${SITE_TITLE} | ${BRAND_NAME}`,
    description: BRAND_DESCRIPTION,
    type: 'website',
    url: '/',
    siteName: BRAND_NAME,
    locale: 'en_NZ',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_TITLE} | ${BRAND_NAME}`,
    description: BRAND_DESCRIPTION,
    images: [{ url: '/og-image.png', alt: OG_IMAGE_ALT }],
  },
};

export const viewport: Viewport = {
  themeColor: BRAND_THEME_COLOR,
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NZ" className={`${inter.variable} ${bricolage.variable}`}>
      <body className="min-h-screen antialiased">
        <PlanLinksContainer />
        {children}
      </body>
    </html>
  );
}
