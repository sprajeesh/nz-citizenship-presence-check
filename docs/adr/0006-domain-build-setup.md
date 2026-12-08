# 0006. Build setup for the domain package

Status: Accepted. Date: 2026-12-08.

## Context

The package is used by Next.js, Vitest and, later, Workers.

## Decision

Consume the TypeScript source directly: `exports` points at `src/index.ts`, Next.js uses `transpilePackages`, Vitest handles TS natively. Set `sideEffects: false`. No `tsup` or build step.

## Consequences

Simplest setup, with no stale build output. The package cannot be published to npm as it is; if that is ever needed, add a build then.
