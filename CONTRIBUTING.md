# Contributing

Thanks for helping with Kiwi Citizen Planner. This page covers how we work on changes. Other topics
live in one place each, so follow the links:

| Topic                                   | Where                                        |
| --------------------------------------- | -------------------------------------------- |
| Setup, scripts, folder map              | [README.md](README.md)                       |
| Dependency rules and what goes where    | [docs/architecture.md](docs/architecture.md) |
| The eligibility rules and their sources | [docs/rules.md](docs/rules.md)               |
| Releases, deployment and rollback       | [docs/releasing.md](docs/releasing.md)       |
| Why things are the way they are         | [docs/adr](docs/adr)                         |

Read the architecture page before changing code; its dependency rules are the most common review
comments.

## Making a change

1. Branch from `main` with a conventional prefix: `feat/`, `fix/`, `docs/`, `chore/`, `refactor/`,
   `test/` or `ci/`, for example `fix/web-heatmap-focus`.
2. Keep commits small and atomic, one logical change each.
3. Write commit messages and PR titles as [Conventional Commits](https://www.conventionalcommits.org/):
   `type(scope): summary`, with scope `web` or `domain` where it applies. Release notes and version
   bumps are generated from them, so use `feat:` for new behaviour and `fix:` for bug fixes.
4. Add or update tests with the change. A rule, constant or fixture change needs a matching update
   to `docs/rules.md` and an explanation in the PR.
5. For larger work, stack small branches and open stacked PRs, each targeting the branch below it.

## Before you open a PR

Run what CI runs (commands are in the [README scripts table](README.md#scripts); the jobs are listed in
[docs/releasing.md](docs/releasing.md#ci-and-the-deploy-gate)): lint, format check, typecheck, unit
tests, the domain tests in both time zones, and the Playwright e2e suite. Accessibility is a
requirement: colour is never the only signal, everything works from the keyboard, and axe reports
no violations in the light and dark themes.

If you touch the build, deployment or headers, also run the e2e suite against the local Workers
runtime: start `npm run preview -w apps/web`, then in another terminal run
`E2E_BASE_URL=http://localhost:<port> npm run test:e2e` using the port the preview prints.

## Pull requests

- Say what changed and why, and note anything you could not verify.
- Squash-merge. The PR title becomes the commit message on `main`, so it must be a conventional
  commit.
- If the base branch of a stacked PR was squash-merged, rebase the next branch onto `main` with
  `git rebase --onto origin/main <old-base-commit> <branch>`.
- Contributors do not deploy, and an ordinary PR must not be titled `release:`. See
  [docs/releasing.md](docs/releasing.md).

## Documentation and decisions

Update the README or the docs above when behaviour or structure changes, and keep each fact in one
place with a link from elsewhere. If you change the architecture, edit `docs/architecture.drawio` in
[draw.io](https://app.diagrams.net) and re-export `docs/architecture.svg`. Record a significant
decision as a new ADR in `docs/adr/`, numbered in sequence, with context, decision and consequences.

## Reporting problems

Open a GitHub issue with the dates (or a description of the trips) that reproduce the problem, the
result you expected and the one you got. Do not paste personal immigration documents. This tool is
a planning aid, not an official assessment.
