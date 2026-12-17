import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';

describe('robots', () => {
  it('allows crawling, hides the API and names the sitemap', () => {
    const r = robots();
    expect(r.sitemap).toMatch(/^https:\/\/.+\/sitemap\.xml$/);
    expect(JSON.stringify(r.rules)).toContain('/api/');
  });
});
