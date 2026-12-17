import { describe, expect, it } from 'vitest';
import { FAQ_GROUPS } from '@/lib/faq';
import { faqJsonLd, pageMetadata, serializeJsonLd } from '@/lib/seo';

describe('seo', () => {
  it('lists every FAQ item as a question', () => {
    const total = FAQ_GROUPS.reduce((n, g) => n + g.items.length, 0);
    expect(faqJsonLd().mainEntity).toHaveLength(total);
  });

  it('escapes < in serialised JSON-LD', () => {
    expect(serializeJsonLd({ a: '</script>' })).not.toContain('<');
  });

  it('sets a canonical and Open Graph url from the path', () => {
    const m = pageMetadata({ title: 'About', description: 'd', path: '/about' });
    expect(m.alternates?.canonical).toBe('/about');
    expect(m.openGraph?.url).toBe('/about');
  });
});
