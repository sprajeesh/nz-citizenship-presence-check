# 0005. Boundary enforcement tool

Status: Deferred. Date: 2026-12-08.

## Context

The domain's purity is checked by ESLint restricted-import and restricted-global rules. Rules for the web app (public entry point only, components not importing from `app/`) are not yet enforced.

## Decision

Keep the ESLint rules for now. Choose `dependency-cruiser` or `eslint-plugin-boundaries` when the web app is restructured.

## Consequences

Web boundaries rely on review until then.
