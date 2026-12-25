# Kiwi Citizen Planner

Check whether you meet the physical presence requirement for New Zealand citizenship by grant, and
see the best dates to apply. Everything is calculated in your browser and your dates are never sent
to a server ([how](docs/architecture.md#privacy-and-data-flow)).

**Use it at <https://kcp.enteaashayam.org.nz>.**

> Planning aid only. Not legal advice or an official assessment. Any eligibility date shown is only
> a calculation: double-check it in the [official NZ presence calculator](https://www.govt.nz/browse/passports-citizenship-and-identity/nz-citizenship/) before you start your
> application. Confirm with Immigration New
> Zealand or the Department of Internal Affairs before you apply.

## The rule in short

On an application date you need at least **240 days** in New Zealand in **each** of the five
12-month periods counted backwards from that date, and at least **1,350 days** across all five. The
app scans a range of dates and shows which days qualify, the window you can apply in, and the
safest date inside it. Details and sources: [docs/rules.md](docs/rules.md).

## What it does

- Enter your residence start date and past and planned trips, one by one or by pasting a list.
- See a verdict, the earliest date you can apply, a presence dashboard for each period, a calendar
  and timeline of which dates qualify, and a plain-language explanation of the count.
- Try a hypothetical trip ("What if I travel again?") without changing your record.
- Share the plan as a link, print a summary, or choose to remember it on this device.
- Download a backup of your plan and restore it later; reset clears everything after confirmation.
- Help pages: FAQ, About, Privacy and Contact.

## Quick start

Requires Node 24 (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
```

The e2e suite also needs Chromium: `npx playwright install --with-deps chromium` in `apps/web`.

## Scripts

Run these from the repository root, as CI does.

| Command                              | What it does                                                                      |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| `npm run dev`                        | Start the web app                                                                 |
| `npm run build`                      | Production build                                                                  |
| `npm run lint` / `npm run format`    | ESLint / Prettier (`format:check` to verify only)                                 |
| `npm run typecheck`                  | TypeScript in every workspace                                                     |
| `npm test`                           | Unit tests (domain and web)                                                       |
| `npm run test:tz -w packages/domain` | Domain tests under `Pacific/Auckland` and `America/Los_Angeles`                   |
| `npm run test:e2e`                   | Playwright flows, axe, responsive and CSP checks (starts `next dev` on port 3100) |
| `npm run preview -w apps/web`        | Build with OpenNext and run in the local Workers runtime                          |
| `npm run deploy -w apps/web`         | Build and deploy to Cloudflare (needs `wrangler login`)                           |

## Where things are

| Topic                                               | Where                                        |
| --------------------------------------------------- | -------------------------------------------- |
| Structure, dependency rules, privacy, UI primitives | [docs/architecture.md](docs/architecture.md) |
| The eligibility rules and their sources             | [docs/rules.md](docs/rules.md)               |
| How to contribute                                   | [CONTRIBUTING.md](CONTRIBUTING.md)           |
| CI, releases, deployment, secrets, rollback         | [docs/releasing.md](docs/releasing.md)       |
| Decisions and their reasons                         | [docs/adr](docs/adr)                         |
| Scope, known limits and what may come next          | [docs/roadmap.md](docs/roadmap.md)           |
| Instructions for AI coding agents                   | [AGENTS.md](AGENTS.md)                       |
