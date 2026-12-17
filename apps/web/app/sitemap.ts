import type { MetadataRoute } from 'next';
import { SITE_PAGES } from '@/lib/seo';
import { getSiteUrl } from '@/lib/siteUrl';

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl();
  return SITE_PAGES.map((p) => ({
    url: p.path === '/' ? site : `${site}${p.path}`,
    changeFrequency: 'monthly',
    priority: p.path === '/' ? 1 : 0.6,
    ...(p.path === '/' ? { images: [`${site}/og-image.png`] } : {}),
  }));
}
