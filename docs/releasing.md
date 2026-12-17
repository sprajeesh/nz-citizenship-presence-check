# Releasing

Releases are made by [release-please](https://github.com/googleapis/release-please). `apps/web` and
`packages/domain` are versioned and tagged separately, each with its own changelog.

| Component | Path              | Tag format      | Changelog                      |
| --------- | ----------------- | --------------- | ------------------------------ |
| web       | `apps/web`        | `web@v0.2.0`    | `apps/web/CHANGELOG.md`        |
| domain    | `packages/domain` | `domain@v0.2.0` | `packages/domain/CHANGELOG.md` |

Versions start at 0.1.0 (`.release-please-manifest.json`). While below 1.0, a breaking change bumps
the minor version (`bump-minor-pre-major`).

## How a release happens

1. Write conventional commits (`feat:`, `fix:`, and so on). Use the scope `web` or `domain`, or
   rely on the files touched: release-please assigns a commit to a component by its path.
2. Merge a PR whose title starts with `release:`. After CI passes on `main`, the Release Please
   workflow opens or updates one release PR per component that has releasable changes.
3. Merge a release PR (`chore(main): release web 0.2.0`). The version and changelog are committed,
   and once CI passes again the workflow creates the tag and the GitHub Release.
4. The same `chore(main): release …` merge, like a `release:` commit, lets the CI `deploy` job run
   and publish the app to Cloudflare Workers. A domain-only release also redeploys the app, which
   is harmless.

Only commits that follow the gate (`release:` or `chore(main): release `) trigger release-please
or a deploy, so ordinary merges to `main` never release anything.

## CI and the deploy gate

`.github/workflows/ci.yml` runs on pull requests and pushes to `main`:

| Job             | What it does                                                              |
| --------------- | ------------------------------------------------------------------------- |
| `verify`        | lint, format check, typecheck, unit tests, domain tests in two time zones |
| `e2e`           | Playwright with Chromium (uploads the report on failure)                  |
| `security-scan` | Snyk code and dependency scans, medium severity and above                 |
| `deploy`        | OpenNext build and `wrangler deploy`, after the three jobs above pass     |

`deploy` runs only for a push to `main` whose head commit message starts with `release:` or
`chore(main): release ` (release-please's merge). With squash merges the message is the PR title,
so title the release PR `release: ...`. Only these commits trigger release-please or a deploy, so
ordinary merges to `main` never release anything. Contributors must not title an ordinary PR
`release:`.

Dependabot (`.github/dependabot.yml`) opens weekly dependency PRs. The Robin workflow
(`.github/workflows/robin.yml`) reviews pull requests.

## One-time setup

| Secret or variable                                                                                          | Where                            | Used by                 |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------------------- |
| `CLOUDFLARE_API_TOKEN` (Workers edit, plus zone Read, Workers Routes and DNS edit on `enteaashayam.org.nz`) | secret, `production` environment | `deploy`                |
| `CLOUDFLARE_ACCOUNT_ID`                                                                                     | secret, `production` environment | `deploy`                |
| `SNYK_TOKEN`                                                                                                | repository secret                | `security-scan`         |
| `RELEASE_PLEASE_TOKEN`                                                                                      | repository secret                | Release Please workflow |
| `LLM_API_KEY`, variable `LLM_BASE_URL`                                                                      | repository secret and variable   | Robin PR review         |

`RELEASE_PLEASE_TOKEN` must be a personal access token, not `GITHUB_TOKEN`, so that the release PRs
trigger CI. Give it Contents (read and write), Pull requests (read and write) and Actions (read).
Without the Actions scope the API rejects it (release-please-action issue 1048).

The app itself needs no secrets. The one optional build-time setting is `NEXT_PUBLIC_SITE_URL`,
the absolute site URL used in page metadata (default in `apps/web/lib/siteUrl.ts`). `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (set as a GitHub repository or environment variable; the deploy job passes it to the build) optionally adds the Google Search Console verification meta tag. If the app ever
needs a runtime secret, add it with `wrangler secret put`, and bindings in `apps/web/wrangler.jsonc`.

## Production release runbook

Production is the Cloudflare Worker `kiwi-citizen-planner`, served at `https://kcp.enteaashayam.org.nz`
(a Workers custom domain declared in `apps/web/wrangler.jsonc`; the `enteaashayam.org.nz` zone must be
active in the same Cloudflare account, and the API token needs access to that zone). Nothing reaches it except through the
CI `deploy` job (or a manual deploy, see below).

### Origins

The Worker is reachable at the custom domain and, for now, at its `workers.dev` URL, kept as a
fallback. Plans saved in `localStorage` are per origin, so they do not carry across hosts, and
bookmarks to `workers.dev` keep working only while it stays enabled. Once the custom domain is
verified, set `"workers_dev": false` in `apps/web/wrangler.jsonc` to retire the old URL. Hash share
links work on either host.

### Before you start

- Everything you want in the release is merged to `main` and CI is green there.
- Commits since the last release use conventional prefixes. `feat:` and `fix:` appear in the
  changelog and bump the version; `docs:`, `chore:`, `test:`, `ci:` and `refactor:` do not on their
  own, so a release made only of those produces no release PR.
- The secrets in [One-time setup](#one-time-setup) exist.

### Steps

1. **Start the release.** Merge a PR whose title starts with `release:`, for example
   `release: planner v0.2`. It can carry real changes, or be an empty commit:

   ```bash
   git checkout -b chore/release-0-2 origin/main
   git commit --allow-empty -m "release: planner v0.2"
   git push -u origin HEAD   # open a PR titled "release: planner v0.2", squash-merge it
   ```

   You can also run the **Release Please** workflow by hand (Actions, then Run workflow) to
   refresh the release PRs without a new commit.

2. **Wait for CI on `main`.** Two things follow from that merge commit once `verify` and `e2e`
   pass:
   - the **deploy** job publishes `main` to production, because the message starts with `release:`;
   - the **Release Please** workflow opens or updates one release PR per component that has
     releasable commits (`chore(main): release web 0.2.0`, and `… domain 0.2.0`).

3. **Review the release PR.** Check the version bump and the changelog entries. Fix wording by
   editing the PR's `CHANGELOG.md`, or change the version by adding a `Release-As: x.y.z` footer to
   a commit.

4. **Merge the release PR(s).** The merge commit starts with `chore(main): release `, so CI runs
   again, the `deploy` job publishes the version-bumped build, and the Release Please workflow
   creates the tag (`web@v0.2.0`) and the GitHub Release. Merge `web` and `domain` separately; each
   is its own release.

5. **Verify production.**
   - Open `https://kcp.enteaashayam.org.nz` and enter a test residence date and trip: the results should render without errors.
   - `GET /api/health` returns `{"ok":true,"version":"<new web version>"}`.
   - Check the response headers (CSP, HSTS) and Workers Logs in the Cloudflare dashboard.

The `release:` merge in step 1 already deploys the current `main`, so production is briefly one
deploy ahead of the version number. The version-bump merge in step 4 brings them back together.

### If something fails

- **Deploy job failed:** open the run in Actions. A missing or wrong Cloudflare secret is the
  usual cause. A token without zone permissions for `enteaashayam.org.nz`, or a zone that is not
  yet Active, fails at the custom-domain step. Re-run the job after fixing it, or merge another
  `release:` commit.
- **No release PR appears:** the head commit on `main` must start with `release:` and CI must have
  succeeded. Run the Release Please workflow by hand. A release made only of `docs:` or `chore:`
  commits creates no PR.
- **Release PR shows no checks:** `RELEASE_PLEASE_TOKEN` is missing or is `GITHUB_TOKEN`.
- **Bad release in production:** roll the Worker back to its previous version from the Cloudflare
  dashboard (Workers, then the Worker's Deployments tab) or with `npx wrangler rollback` from
  `apps/web`. Then merge a `release: revert …` PR that reverts the faulty change. These Cloudflare
  steps are from memory; check the current Cloudflare docs.

### Manual deploy

For an emergency, deploy from a clean checkout of `main`:

```bash
npx wrangler login
npm ci
npm run deploy -w apps/web
```

A manual deploy skips CI and the tag, so follow it with the normal release.
