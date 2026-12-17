import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getSiteUrl } from '@/lib/siteUrl';

describe('sitemap', () => {
  it('lists every page with absolute URLs', () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toHaveLength(5);
    for (const u of urls) expect(u.startsWith(getSiteUrl())).toBe(true);
    expect(urls.some((u) => u.endsWith('/faq'))).toBe(true);
  });
});
