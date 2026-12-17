import { headers } from 'next/headers';
import { serializeJsonLd } from '@/lib/seo';

/** Structured data for search engines. Uses the per-request CSP nonce set in `middleware.ts`. */
export async function JsonLd({ data }: { data: unknown }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
