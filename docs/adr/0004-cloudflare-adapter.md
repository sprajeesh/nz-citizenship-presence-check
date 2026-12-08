# 0004. Cloudflare adapter: OpenNext

Status: Accepted. Date: 2026-12-08.

## Context

The app is deployed to Cloudflare Workers. The two candidates were vinext and OpenNext
(`@opennextjs/cloudflare`). The author's other project already deploys Next.js to Workers with
OpenNext through GitHub Actions.

## Decision

Use `@opennextjs/cloudflare` with `wrangler`. Configuration follows the OpenNext get-started and
caching pages (https://opennext.js.org/cloudflare/get-started,
https://opennext.js.org/cloudflare/caching): `nodejs_compat` and `global_fetch_strictly_public`
flags, a compatibility date of 2024-09-23 or later, `main` and `assets` pointing at `.open-next`.
There is no ISR, image optimisation or binding, so `open-next.config.ts` uses the defaults.
Workers Logs is enabled in `wrangler.jsonc`.

## Consequences

- The Wrangler configuration reference on developers.cloudflare.com could not be read when this
  was written, so the observability setting and the choice of compatibility date (2026-12-01) are
  not checked against it. Re-check them before relying on them.
- vinext was not evaluated. Switching later means replacing the adapter files only.
- Security headers (CSP, HSTS and so on) are not yet configured. `next.config` headers do not apply
  to static assets on Workers, so a complete set needs a Worker-level approach. See the roadmap.
