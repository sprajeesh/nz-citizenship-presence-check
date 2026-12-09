# Releasing

Releases are made by [release-please](https://github.com/googleapis/release-please). `apps/web` and
`packages/domain` are versioned and tagged separately, each with its own changelog, as in the
location-intelligence project.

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

## One-time setup

Create a personal access token and save it as the repository secret `RELEASE_PLEASE_TOKEN`. It must
be a PAT, not `GITHUB_TOKEN`, so that the release PRs trigger CI. Give it Contents (read and write),
Pull requests (read and write) and Actions (read). Without the Actions scope the API rejects it
(release-please-action issue 1048).

The Cloudflare secrets for deployment are described in the README.
