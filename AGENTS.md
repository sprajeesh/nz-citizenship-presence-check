# AGENTS.md

Guidance for AI coding agents working in this repo. Human docs live in `README.md`, `CONTRIBUTING.md` and `docs/`; this page links to them rather than repeating them.

## What this is

Kiwi Citizen Planner: checks the NZ citizenship-by-grant physical presence rule and suggests application dates. An npm-workspaces monorepo with one Next.js app (`apps/web`) and one pure TypeScript package (`packages/domain`, `@kcp/domain`). No backend: results are computed in the browser. Structure and diagram: `docs/architecture.md`. The rules as implemented: `docs/rules.md`. Decisions: `docs/adr/`.

## Commands

Node 24 (`.nvmrc`). Run from the repo root, as CI does. The full list is the README "Scripts" table; before finishing a change run `lint`, `format:check`, `typecheck`, `test`, `test:tz -w packages/domain` and `test:e2e`.

E2E needs Chromium (`npx playwright install --with-deps chromium` in `apps/web`). If it can't be installed, say so rather than skipping it. Testing against the Workers runtime: `CONTRIBUTING.md`, "Before you open a PR".

## Conventions and gotchas

Rationale for each is in the linked page.

- **Eligibility rules live only in `packages/domain`.** A change to a rule, constant or fixture needs a matching update to `docs/rules.md`.
- **Domain must stay pure** (no React/Next/Node, `process`, `window`, `fetch`, `Date.now`, `Math.random`; "today" is an argument; TZ-independent). `docs/architecture.md`.
- **No user dates may leave the browser.** Don't log, send or store them server-side. `docs/architecture.md#privacy-and-data-flow`.
- **Saving, backup and privacy.** `localStorage` is touched only in `apps/web/lib/storage.ts`; never overwrite saved data that failed to load. A new backup format means a new `BACKUP_VERSION` and a reader for the old one. Changing what is stored or where means updating `app/privacy/page.tsx` too. `docs/architecture.md#saving-backup-and-recovery`.
- **Import the domain only from `@kcp/domain` or `@kcp/domain/testing`**; it has no build step.
- **Only containers hold state and side effects.** Use the shared UI primitives; ESLint rejects raw `<button>`, `<a>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`. Need-to-component table: `docs/architecture.md#ui-primitives`.
- **CSP uses a per-request nonce** set in `apps/web/middleware.ts` (ADR 0008); inline scripts need it, and `apps/web/e2e/security.spec.ts` checks the headers.
- **The earliest eligible window drives the headline verdict and best date** (ADR 0007).
- **Commits, PR titles and branches follow `CONTRIBUTING.md`** (Conventional Commits, scope `web` or `domain`).
- **Never title a PR `release:`**, and don't hand-edit `CHANGELOG.md` files or `.release-please-manifest.json`. `docs/releasing.md`.
- **Update docs in the one place they live** and link from elsewhere. If the architecture changes, update `docs/architecture.drawio` and re-export `docs/architecture.svg`.
