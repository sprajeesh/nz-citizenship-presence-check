# 0001. One Next.js app, no separate backend

Status: Accepted. Date: 2026-12-08.

## Context

The app began as a Next.js front end, an Express API and a rules package. The browser already runs the rules, so the API only repeated them.

## Decision

Ship a single Next.js app. Its server side serves the page and `GET /api/health` and nothing else.

## Consequences

One deployable and no CORS or service-to-service plumbing. Trip dates never leave the browser. Any future HTTP API is a separate decision (see the roadmap).
