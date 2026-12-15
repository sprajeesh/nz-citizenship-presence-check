# Roadmap

## Not in scope today

- Provisions for Cook Islands, Niue and Tokelau residents.
- The citizenship test (planned for late 2027) and the exceptions route to citizenship.
- Accounts, saved profiles and any server-side storage.
- Analytics of any kind.
- An official count of departure and return days: Immigration NZ's handling is not fully published,
  so the app offers a "strict counting" setting ([rules.md](rules.md#counting-days)).

## Possible next steps

- **Legal review of the privacy notice.** `/privacy` is written with Privacy Act 2020 principles 3 and
  5 in mind but has had no legal assessment.
- **Optional encrypted backups.** Backups are plain JSON.
- **Verify the cited sources** in [rules.md](rules.md#sources) against the Citizenship Act and govt.nz.
- **Preview deployments.** Deploy a preview Worker per pull request, and run Playwright against the
  Workers preview in CI (today that is a manual step, see [CONTRIBUTING.md](../CONTRIBUTING.md)).
- **Repository standards.** `CODEOWNERS`, commitlint, Husky and lint-staged.
- **Web layering and enforced boundaries.** Move to `src/features/planner` and add
  `dependency-cruiser` or `eslint-plugin-boundaries` ([ADR 0005](adr/0005-boundary-tool.md)).
- **Responsive scanning.** Move the heatmap scan into a Web Worker if a 36-month scan ever feels slow.
- **Native-feeling date entry.** The date field uses the browser's date input; typed `DD-MM-YYYY`
  works only in the paste dialog.
- **Optional Hono API on Workers** importing `@kcp/domain`, called through a service binding, if a
  second client appears. The browser would still compute locally.
