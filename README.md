# Kiwi Citizen Planner

Check whether you meet the physical presence requirement for New Zealand citizenship by grant, and
see the best dates to apply. Everything is calculated in your browser. Your dates are never sent to
a server.

> Planning aid only. Not legal advice or an official assessment. Confirm with Immigration New
> Zealand or the Department of Internal Affairs before you apply.

## The rule in short

On an application date you need at least **240 days** in New Zealand in **each** of the five
12-month periods counted backwards from that date, and at least **1,350 days** across all five. The
app scans a range of dates and shows which days qualify, the window you can apply in, and the
safest date inside it. Details and sources: [docs/rules.md](docs/rules.md).

## Quick start

Requires Node 20 (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
```

## Scripts

| Command                              | What it does                                                    |
| ------------------------------------ | --------------------------------------------------------------- |
| `npm run dev`                        | Start the web app                                               |
| `npm run build`                      | Production build                                                |
| `npm run lint` / `npm run format`    | ESLint / Prettier (`format:check` to verify only)               |
| `npm run typecheck`                  | TypeScript in every workspace                                   |
| `npm test`                           | Unit tests (domain and web)                                     |
| `npm run test:tz -w packages/domain` | Domain tests under `Pacific/Auckland` and `America/Los_Angeles` |
| `npm run test:e2e`                   | Playwright flows and axe accessibility checks                   |

## Folder map

```
apps/web           Next.js app: app/, components/ (presentational), containers/ (logic), lib/, e2e/
packages/domain    @kcp/domain: pure TypeScript rules, scanning and zod schemas
docs/              rules.md, architecture.md, roadmap.md, adr/
```

How the pieces fit and the dependency rules: [docs/architecture.md](docs/architecture.md).
Decisions and their reasons: [docs/adr](docs/adr).

## Privacy

Trip and residence dates stay in the browser. They live in the URL hash so you can share or
bookmark a plan, and, only if you tick "Remember on this device", in `localStorage`. The server
serves the page and `GET /api/health` and never receives dates.

## Known limitations

- Provisions for Cook Islands, Niue and Tokelau residents are not modelled.
- The planned citizenship test and the exceptions route are not covered.
- How Immigration NZ counts departure and return days is not fully published, so the app offers a
  "strict counting" setting.
- The source citations in `docs/rules.md` have not yet been verified against the Act and govt.nz.
- The date field uses the browser's date input.

See [docs/roadmap.md](docs/roadmap.md) for what may come next, including Cloudflare Workers
deployment.
