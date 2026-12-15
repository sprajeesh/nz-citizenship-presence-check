# Production readiness review (phase 5)

Findings from reviewing the implementation before the phase 5 changes, and what was done about each.
Rules and counting are unchanged. See [architecture.md](architecture.md) for the structure.

## How data is held

| Where                                     | What                            | When                                    |
| ----------------------------------------- | ------------------------------- | --------------------------------------- |
| React state (`usePlannerState`)           | Residence date, trips, settings | Always, in memory                       |
| URL hash (`#<lz-string>`)                 | The same plan, compressed       | Always while the plan is not blank      |
| `localStorage` `kcp:state`/`kcp:remember` | The same plan                   | Only if "Remember on this device" is on |
| Clipboard / print                         | The generated summary           | Only when the user asks                 |

There is no backend, account, cookie, analytics, or third-party request. `connect-src` is `'self'`
and the only server route is `/api/health`, which returns no user data. The font is self-hosted at
build time by `next/font`. Nothing is logged anywhere (`console.*` is not used in app code).

## Findings and actions

| #   | Finding                                                                                                                                                          | Action                                                                                                                 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1   | If saved data failed to load while "remember" was on, the next autosave overwrote it with the blank state.                                                       | Failed loads are quarantined, autosave is held while blank, and the user is told.                                      |
| 2   | `localStorage` quota and unavailable-storage errors were swallowed silently.                                                                                     | Save reports `ok`, `quota` or `unavailable`; the Your data card shows it.                                              |
| 3   | Saved data had no version and no schema check beyond the URL decoder.                                                                                            | Saved data is a versioned envelope; legacy values still load. Validated on read.                                       |
| 4   | No way to back up or restore a plan except the URL.                                                                                                              | Versioned JSON backup and a validated, previewed restore ([format](#backup-format)).                                   |
| 5   | Reset sat only in the results summary, so it was unreachable while no summary existed even if trips or saved data did.                                           | Also offered in Your data when there is no summary.                                                                    |
| 6   | No error boundary: a render error showed Next's default page.                                                                                                    | `app/error.tsx` and `app/global-error.tsx` with recovery and no technical details.                                     |
| 7   | The plan lives in the URL hash. It is never sent to a server, but it is visible in the address bar, bookmarks and shared links.                                  | Kept (it is the share feature, [ADR 0008](adr/0008-security-headers.md) is unaffected); disclosed on the privacy page. |
| 8   | Privacy wording was one sentence in the footer and About.                                                                                                        | `/privacy` page, linked from the footer; wording matches the implementation.                                           |
| 9   | `npm audit` reports `zod` (via `@kcp/domain`, v3.25.76). It is a DoS on oversized collections validated by zod; the web app never validates user input with zod. | Not reachable from user data; fix needs zod 4 (major bump), left to the dependabot PR.                                 |
| 10  | `https://www.dia.govt.nz/Citizenship` style links return 404.                                                                                                    | Only links that resolve are used (govt.nz and immigration.govt.nz, checked 2026-12-15).                                |

Other `npm audit` items are in dev tooling (`@opennextjs/cloudflare` chain) and are not shipped to
users.

## Backup format

```json
{
  "app": "kiwi-citizen-planner",
  "kind": "backup",
  "version": 1,
  "exportedAt": "2026-12-15T01:02:03.000Z",
  "residenceStart": "2022-03-01",
  "trips": [{ "left": "2023-01-01", "returned": "2023-01-20", "planned": false }],
  "settings": { "strictCounting": false, "buffer": 0, "months": 24 }
}
```

Restoring replaces the current plan after confirmation. Any invalid record, duplicate, overlap, more
than 100 trips, unknown version or unknown field rejects the whole file; nothing is partly applied.
The file contains personal travel dates and is not encrypted.
