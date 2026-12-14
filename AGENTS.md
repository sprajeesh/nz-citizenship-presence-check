# AGENTS.md

Guidance for AI coding agents working in this repo. Human docs live in `README.md`, `CONTRIBUTING.md` and `docs/`.

## What this is

Kiwi Citizen Planner: checks the NZ citizenship-by-grant physical presence rule (240 days in each of five 12-month periods, 1,350 total) and suggests application dates. An npm-workspaces monorepo with one Next.js app (`apps/web`) and one pure TypeScript package (`packages/domain`, `@kcp/domain`). There is no backend: results are computed in the browser, and trip dates live in the URL hash (and `localStorage` only if the user opts in). The app deploys to Cloudflare Workers via OpenNext.

## Layout

- `apps/web/containers/`: the only place for state and side effects (URL hash, storage, clipboard). `components/` is presentational. `lib/` holds view models and formatting.
- `packages/domain/src/index.ts`: the only public entry point. `@kcp/domain/testing` exports example fixtures.
- `docs/rules.md` (rules as implemented), `docs/architecture.md` (dependency rules), `docs/adr/` (decisions).

## Commands

Node 24 (`.nvmrc`). Run from the repo root, as CI does:

```bash
npm ci                                  # or npm install
npm run lint && npm run format:check
npm run typecheck
npm test                                # vitest in both workspaces
npm run test:tz -w packages/domain      # domain tests under Pacific/Auckland and America/Los_Angeles
npm run test:e2e                        # Playwright; starts `next dev` on port 3100 itself
npm run dev                             # http://localhost:3000
```

E2E needs Chromium: `npx playwright install --with-deps chromium` in `apps/web`. If it can't be installed, say so rather than skipping it. To test against the Workers runtime, run `npm run preview -w apps/web` and set `E2E_BASE_URL=http://localhost:<port>`.

## Conventions and gotchas

- **Eligibility rules live only in `packages/domain`.** Never duplicate rule logic in `apps/web`. A change to a rule, constant or fixture needs a matching update to `docs/rules.md`.
- **Domain must stay pure.** ESLint bans React/Next/Node imports, `process`, `window`, `fetch`, `Date.now` and `Math.random` in `packages/domain/src`. "Today" is passed in as an argument. Dates are integer UTC day numbers, parsed to and from ISO only at the edges; use `TZ`-independent code, since CI runs the suite in two time zones.
- **No user dates may leave the browser.** Don't log, send or store them server-side. The server only serves the page and `GET /api/health`.
- **Domain has no build step.** It's consumed as TypeScript source (`transpilePackages`, direct in Vitest). Import only from `@kcp/domain` or `@kcp/domain/testing`, never its internal files.
- **Use the shared UI primitives in `apps/web/components/`.** ESLint rejects raw `<button>`, `<a>`, `<input>`, `<select>`, `<textarea>` and `<dialog>` outside them, and colours, radii and control height are tokens in `app/globals.css`. Add a new primitive (with a test) rather than a one-off look; the need-to-component table is in `docs/architecture.md`.
- **CSP uses a per-request nonce** set in `apps/web/middleware.ts`. Inline scripts need that nonce, and `apps/web/e2e/security.spec.ts` checks the headers.
- **The earliest eligible window drives the headline verdict and best date** (ADR 0007), not the window with the biggest margin.
- **Commits and PR titles are Conventional Commits** (`type(scope): summary`, scope `web` or `domain`) because release-please generates versions and changelogs from them. Branch prefixes: `feat/ fix/ docs/ chore/ refactor/ test/ ci/`.
- **Never title a PR `release:`.** Deploy and release-please trigger only from a `main` commit starting with `release:` or `chore(main): release `. Contributors don't deploy (see `docs/releasing.md`).
- Don't hand-edit `CHANGELOG.md` files or the versions in `.release-please-manifest.json`; release-please owns them.
