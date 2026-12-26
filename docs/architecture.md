# Architecture

Kiwi Citizen Planner is one Next.js app plus one pure TypeScript package. There is no backend of our
own: the browser computes every result locally, and a Cloudflare Worker only delivers the page.

![Architecture: the browser runs apps/web and @kcp/domain and keeps dates in the URL hash, optional localStorage and the clipboard; a Cloudflare Worker serves the page; GitHub Actions deploys it.](architecture.svg)

The diagram is [architecture.drawio](architecture.drawio). Edit it in [draw.io](https://app.diagrams.net)
and re-export `architecture.svg` (File, Export as, SVG) in the same change.

## Packages

| Path              | Role                                                                           |
| ----------------- | ------------------------------------------------------------------------------ |
| `apps/web`        | The only deployable. UI, URL-hash state, opt-in localStorage, `/api/health`.   |
| `packages/domain` | The only home of the eligibility rules. Pure functions, depends on `zod` only. |

## Dependency rules

1. `apps/web` may import `@kcp/domain` (and `@kcp/domain/testing` for the example data). It must
   not reach into the package's internal files.
2. `@kcp/domain` imports nothing from `apps/*`, React, Next or any Node API, and does not read the
   clock, `process` or globals. "Today" is always passed in. ESLint enforces this for
   `packages/domain/src` (see `eslint.config.mjs`). Dates are integer UTC day numbers
   ([rules.md](rules.md#dates)).
3. In `apps/web`, only containers hold business logic and side effects; components are
   presentational and have their own test file. Rule logic is never duplicated in `apps/web`: view
   models in `lib/` only select, subtract and word what the domain returns.
4. No user dates are ever sent to, logged or stored by a server (see [Privacy](#privacy-and-data-flow)).

Rules 1, 3 and 4 rely on review: boundary tooling for the web app is deferred
([ADR 0005](adr/0005-boundary-tool.md)).

## Web app layout

```
apps/web
  app/          routes: / (planner), /about, /faq, /privacy, /contact, /api/health; error.tsx and global-error.tsx; layout, manifest, globals.css
  containers/   PlannerContainer owns the planner state and renders the Inputs and Results
                containers; others wrap trips, dialogs, import, the calendar, what-if and share links
  components/   presentational UI and the shared primitives (table below)
  lib/          view models (analysis, dashboard, timeline, explanation, print), URL and storage
                codec (state, storage, paste), formatting, brand, security headers
  e2e/          Playwright specs, including axe, responsive and CSP checks
  middleware.ts per-request CSP nonce and security headers
```

## Domain package layout

```
packages/domain/src
  calendar/   integer UTC day numbers, ISO parsing and formatting
  rules/      constants: 240 days per period, 1,350 total, 5 periods
  model/      types, trip intervals, zod schemas
  evaluate.ts scan.ts windows.ts best-date.ts   the public operations
  testing/    example fixtures (separate entry: @kcp/domain/testing)
  index.ts    the only public entry point
```

The package is consumed as TypeScript source (`transpilePackages` in Next.js, direct in Vitest), so
there is no build step ([ADR 0006](adr/0006-domain-build-setup.md)). What the operations compute is
in [rules.md](rules.md).

## Privacy and data flow

- Trip and residence dates exist only in the browser: in memory, in the URL hash (so a plan can be
  shared or bookmarked), in `localStorage` only if the user turns on "Remember on this device", and
  in files the user creates (a downloaded backup, a printed or copied summary). None is encrypted.
- The Worker serves the page and static assets and answers `GET /api/health`
  (`{ ok, version }`). It never receives dates (browsers do not send the hash), and the app logs
  nothing about user input. The host still sees ordinary request metadata such as IP address.
- The user-facing notice is `/privacy` (`app/privacy/page.tsx`). It must match this section: change
  both together, and do not claim more than is true (for example, the hash is visible in the
  address bar and in shared links).
- Analytics, accounts and server-side storage are out of scope ([roadmap](roadmap.md)).

### Saving, backup and recovery

- `lib/storage.ts` owns `localStorage`. The saved plan is a versioned envelope
  (`{ "v": 1, "state": … }`) under `kcp:state`; the older bare compressed string still loads. Every
  read is validated by `parseState`. A saved copy that cannot be read (damaged, or from a newer
  version) is moved to `kcp:state:unreadable` instead of being overwritten, and autosave is held
  while the plan is blank. Saves report `ok`, `quota` or `unavailable`; clearing confirms the keys
  are gone. `usePlannerState` exposes the result as `problem`, shown in Your data.
- `lib/backup.ts` is the full-plan backup (format in
  [production-readiness.md](production-readiness.md#backup-format)). Parsing is strict and all or
  nothing, uses the same date, duplicate and overlap rules as manual entry, ignores file ids, and
  never echoes file content in errors. Download is disabled until there is a residence start date.
  `BackupContainer` previews it and asks before replacing a
  plan. It is separate from the paste-trips import (`lib/paste.ts`, `lib/importPreview.ts`).
  Change the format only by bumping `BACKUP_VERSION` and keeping the old reader.
- Destructive actions (Reset) is confirmed once, in
  `ConfirmationsContainer`, driven by `confirm` in `usePlannerState`. Reset is in the results
  summary, or in Your data while there is no summary.
- A failure while rendering results is caught by `ErrorBoundaryContainer` (inputs stay usable);
  `app/error.tsx` and `app/global-error.tsx` cover the rest. None shows or logs the error.

## Delivery and security

- Hosting is Cloudflare Workers through OpenNext ([ADR 0004](adr/0004-cloudflare-adapter.md)).
  Configuration is `apps/web/wrangler.jsonc` and `apps/web/open-next.config.ts`.
- `middleware.ts` sets a per-request nonce CSP and the other security headers;
  `public/_headers` repeats the fixed ones for static assets
  ([ADR 0008](adr/0008-security-headers.md)).
- CI, release and deploy are described in [releasing.md](releasing.md).

## SEO

- The planner's `h1` includes the tagline, and the home page explainer (`app/page.tsx`) repeats
  selected answers from `lib/faq.ts`, so search engines get descriptive text.
- Page metadata: root defaults in `app/layout.tsx`; each info page uses `pageMetadata()` from
  `lib/seo.ts` (canonical URL, Open Graph, Twitter).
- `app/robots.ts` and `app/sitemap.ts` build `/robots.txt` and `/sitemap.xml` from `getSiteUrl()`
  and `SITE_PAGES`; `public/llms.txt` summarises the site for AI crawlers.
- JSON-LD (`WebSite`, `WebApplication`, `FAQPage` from `lib/faq.ts`) is rendered by
  `components/JsonLd` with the CSP nonce. It holds no user data.

## UI primitives

Screens are built from the shared components in `apps/web/components/`; do not hand-roll a
control, link, message box or disclosure that one of them already covers. ESLint
(`no-restricted-syntax` in `eslint.config.mjs`) rejects raw `<button>`, `<a>`, `<input>`,
`<select>`, `<textarea>` and `<dialog>` in `components/`, `containers/` and `app/` outside the
primitives themselves.

| Need                             | Use                                                                                    |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| Action                           | `Button`; a link that looks like one: `LinkButton`                                     |
| Link                             | `TextLink` (`external` for off-site); skip link: `SkipLink`                            |
| Text, date, area, select, slider | `TextField`, `DateField`, `TextArea`, `Select`, `RangeField` (all on `FormField`)      |
| Switch, segmented choice         | `Toggle`, `SegmentedControl`                                                           |
| Surface, message, label          | `Card` (with `tone`), `Panel`, `Callout`, `Badge`, `IconTile`                          |
| Expand and collapse              | `Disclosure`                                                                           |
| Modal                            | `Dialog` + `DialogHeader` + `DialogActions` (`ConfirmDialog` for deletes)              |
| Brand, width, headings           | `BrandMark`/`BrandName` and `lib/brand.ts`, `max-w-page`, `text-title`/`text-subtitle` |

Colours, radii and control height are tokens in `app/globals.css`; do not use raw colours or
`rounded-md`-style values in components. Add a new primitive (with a test) rather than a one-off
copy of an existing look.
