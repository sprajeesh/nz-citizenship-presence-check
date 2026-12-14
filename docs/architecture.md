# Architecture

Kiwi Citizen Planner is one Next.js app plus one pure TypeScript package. There is no backend of
our own: the browser computes every result locally.

```
┌──────────────────────────── Browser ────────────────────────────┐
│  apps/web (React UI)                                            │
│    containers  → state, URL hash, localStorage, clipboard       │
│    components  → presentational only                            │
│    lib         → view models, formatting, URL state             │
│          │ imports only the public entry point                  │
│          ▼                                                      │
│  packages/domain  (@kcp/domain)                                 │
│    rules · calendar · model + zod schemas · evaluate · scan     │
└─────────────────────────────────────────────────────────────────┘
        ▲ served by
┌───────┴──────────────┐
│ Next.js server       │  static page + GET /api/health only.
│ (apps/web)           │  Never receives trip or residence dates.
└──────────────────────┘
```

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
   `packages/domain/src` (see `eslint.config.mjs`).
3. In `apps/web`, only containers hold business logic and side effects; components are
   presentational and have their own test file.
4. No user dates are ever sent to, logged or stored by a server.

Full boundary tooling (for example `dependency-cruiser`) is not yet in place; see the roadmap.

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

The package is consumed as TypeScript source (`transpilePackages` in Next.js, direct in Vitest),
so there is no build step. See ADR 0006.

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
| Surface, message, label          | `Card` (with `tone`), `Callout`, `Badge`, `IconTile`                                   |
| Expand and collapse              | `Disclosure`                                                                           |
| Modal                            | `Dialog` + `DialogHeader` + `DialogActions` (`ConfirmDialog` for deletes)              |
| Brand, width, headings           | `BrandMark`/`BrandName` and `lib/brand.ts`, `max-w-page`, `text-title`/`text-subtitle` |

Colours, radii and control height are tokens in `app/globals.css`; do not use raw colours or
`rounded-md`-style values in components. Add a new primitive (with a test) rather than a one-off
copy of an existing look.
