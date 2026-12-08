# 0003. The domain package is the only home of the rules

Status: Accepted. Date: 2026-12-08.

## Context

The rules were in `packages/core`, but input validation lived in the API.

## Decision

Rename it `@kcp/domain`, group it into `calendar`, `rules`, `model` and `testing`, and move the zod input schemas into `model/`. It depends on `zod` only, exposes one public entry point plus `@kcp/domain/testing`, and stays pure: no clock, `process` or globals. ESLint enforces this in `packages/domain/src`.

## Consequences

Validation and rules have one home that any future client can reuse. The rules and fixtures did not change. The tests run under `Pacific/Auckland` and `America/Los_Angeles`.
