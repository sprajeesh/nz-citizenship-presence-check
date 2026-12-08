# Roadmap

## Not in scope today

- Provisions for Cook Islands, Niue and Tokelau residents.
- The citizenship test (planned for late 2027) and the exceptions route to citizenship.
- Accounts, saved profiles and any server-side storage.
- Analytics of any kind.

## Possible next steps

- **Cloudflare Workers deployment.** Run the Next.js app on Workers through an adapter (vinext or
  OpenNext), with preview and production environments, security headers and Workers Logs. Check the
  current Cloudflare documentation before choosing configuration.
- **CI/CD and repository standards.** Preview deploys per pull request, Renovate or Dependabot,
  `CODEOWNERS`, commitlint, Husky and lint-staged, Playwright against the Workers preview.
- **Web layering and enforced boundaries.** Move to `src/features/planner` and add
  `dependency-cruiser` or `eslint-plugin-boundaries`.
- **Responsive scanning.** Move the heatmap scan into a Web Worker if a 36-month scan ever feels slow.
- **Native-feeling date entry.** The date field uses the browser's date input; typed `DD-MM-YYYY`
  works only in the paste dialog.
- **Verify the cited sources** in `docs/rules.md` against the Citizenship Act and govt.nz.
- **Optional Hono API on Workers** importing `@kcp/domain`, called through a service binding, if a
  second client appears. The browser would still compute locally.
