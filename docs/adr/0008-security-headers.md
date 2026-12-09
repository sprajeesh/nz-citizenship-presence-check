# 0008. Security headers and a nonce-based CSP

Status: Accepted. Date: 2026-12-09.

## Context

The app runs on Cloudflare Workers (ADR 0004). `next.config` headers do not apply to static assets
there, and Next.js inlines hydration scripts, so a CSP without `'unsafe-inline'` for scripts needs
a nonce per response.

## Decision

- `apps/web/middleware.ts` creates a nonce for each request and sets a Content-Security-Policy
  (`script-src 'self' 'nonce-…' 'strict-dynamic'`, no `unsafe-inline`, `frame-ancestors 'none'`,
  `object-src 'none'`, and so on), plus `X-Content-Type-Options`, `Referrer-Policy`,
  `Permissions-Policy` and HSTS. The header builders live in `apps/web/lib/security.ts`.
- `apps/web/public/_headers` repeats the fixed headers for static assets, which the middleware does
  not run in front of. A unit test checks that the two lists agree.
- The root layout is `force-dynamic`, because a nonce cannot be baked into a prerendered page. For
  this small app the cost is a Worker render per page load.
- Inline `style` attributes (used by the timeline strip and period bars) are allowed through
  `style-src-attr 'unsafe-inline'`. Inline `<style>` elements are not. In development, `style-src`
  also allows `'unsafe-inline'` and `script-src` allows `'unsafe-eval'` for the dev tooling.

## Consequences

- An e2e test fails on any CSP violation or page error and checks the response headers. All e2e
  tests were run against the local Workers preview with the CSP enforced.
- Removing the inline `style` attributes would let `style-src-attr` be dropped.
- HSTS has no `preload` flag. Add it only if the domain is committed to HTTPS permanently.
- There is no CSP reporting endpoint, so violations show only in visitors' consoles.
