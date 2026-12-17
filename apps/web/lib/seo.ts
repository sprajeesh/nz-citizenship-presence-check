import type { Metadata } from 'next';
import { BRAND_DESCRIPTION, BRAND_NAME } from '@/lib/brand';
import { FAQ_GROUPS } from '@/lib/faq';
import { getSiteUrl } from '@/lib/siteUrl';

export const SITE_TITLE = 'NZ Citizenship Presence Calculator';
export const OG_IMAGE_ALT = `${BRAND_NAME}: a calendar of presence days with the best application date marked`;

/** Pages listed in the sitemap and used for breadcrumbs. */
export const SITE_PAGES = [
  { path: '/', name: 'Planner' },
  { path: '/about', name: 'About' },
  { path: '/faq', name: 'FAQ' },
  { path: '/contact', name: 'Contact us' },
  { path: '/privacy', name: 'Privacy' },
] as const;

/** Per-page metadata with a canonical URL and matching Open Graph / Twitter fields. */
export function pageMetadata(opts: { title: string; description: string; path: string }): Metadata {
  const title = `${opts.title} | ${BRAND_NAME}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      title,
      description: opts.description,
      url: opts.path,
      siteName: BRAND_NAME,
      locale: 'en_NZ',
      type: 'website',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: OG_IMAGE_ALT }],
    },
    twitter: { card: 'summary_large_image', title, description: opts.description },
  };
}

export function homeJsonLd() {
  const site = getSiteUrl();
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: BRAND_NAME,
      url: site,
      description: BRAND_DESCRIPTION,
      inLanguage: 'en-NZ',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: BRAND_NAME,
      url: site,
      description: BRAND_DESCRIPTION,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires JavaScript',
      inLanguage: 'en-NZ',
      isAccessibleForFree: true,
      image: `${site}/og-image.png`,
      screenshot: `${site}/og-image.png`,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'NZD' },
      areaServed: { '@type': 'Country', name: 'New Zealand' },
    },
  ];
}

export function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_GROUPS.flatMap((g) => g.items).map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

/** Serialises JSON-LD safely for an inline script (a `<` could otherwise close the tag). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
