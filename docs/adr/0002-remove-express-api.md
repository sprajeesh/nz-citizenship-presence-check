# 0002. Remove the Express API

Status: Accepted. Date: 2026-12-08.

## Context

`apps/api` exposed `/evaluate` and `/scan` and served only the "Verify on server" button, which compared the server's answer with the browser's. Both ran the same package, so the check proved little and it added a second deployable, a second set of dependencies and a path for user dates to reach a server.

## Decision

Delete `apps/api`, its tests and dependencies, and the Verify button and client. Add `GET /api/health` for uptime checks.

## Consequences

Replacements for each former concern: validation lives in the zod schemas in `@kcp/domain`; rate limiting and security headers move to the hosting layer (for example Cloudflare rules); request logging is left to the platform's logs and must never include dates. The API's OpenAPI document and RFC 7807 error format are gone. The git tag `pre-refactor` marks the last commit that has the API.
