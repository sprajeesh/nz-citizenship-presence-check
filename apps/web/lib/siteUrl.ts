// Keep in step with the custom_domain route in wrangler.jsonc.
const DEFAULT_SITE_URL = 'https://kcp.enteaashayam.org.nz';

/** Absolute site origin with no trailing slash. */
export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).replace(/\/+$/, '');
}
