import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import { getSiteUrl } from '@/lib/siteUrl';

describe('robots', () => {
  it('allows crawling, hides the API and names the sitemap', () => {
    const r = robots();
    expect(r.sitemap).toBe(`${getSiteUrl()}/sitemap.xml`);
    expect(JSON.stringify(r.rules)).toContain('/api/');
  });
});
