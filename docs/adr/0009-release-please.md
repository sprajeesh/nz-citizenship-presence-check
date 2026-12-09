# 0009. Release with release-please, one release per component

Status: Accepted. Date: 2026-12-09.

## Context

The repository holds two versioned units, `apps/web` and `packages/domain`. The author's other
project already uses release-please with a manifest, separate release PRs and a deploy gated on
commit messages.

## Decision

Use release-please (manifest mode, `separate-pull-requests`, tags `<component>@v<version>`),
mirroring that project. The workflow runs after CI succeeds on `main`, and only for `release:` or
`chore(main): release ` commits. The deploy job uses the same gate. See `docs/releasing.md`.

## Consequences

- A `release:` merge is the explicit trigger for both release PRs and deployment. Ordinary merges
  neither release nor deploy.
- Changelog files are generated, so they are excluded from Prettier.
- A personal access token is needed, because release PRs opened with `GITHUB_TOKEN` do not trigger
  CI.
- The configuration was not validated against GitHub before merging, because release-please reads
  it from `main`. Check the first workflow run.
- `packages/domain` is private. It still gets tags and a GitHub Release, but nothing is published
  to npm.
- No `bootstrap-sha` is set, so the first release PRs may list the whole conventional-commit
  history for each path.
