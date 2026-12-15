# 0010. Versioned local storage and a separate full-plan backup

Status: Accepted. Date: 2026-12-15.

## Context

The plan lives in the URL hash and, optionally, `localStorage`. Review for production
([production-readiness.md](../production-readiness.md)) found that a failed load was followed by an
autosave of a blank plan, storage errors were swallowed, there was no schema version, and the only
way to keep a plan was the link.

## Decision

- Keep the architecture: no backend, account or cloud storage.
- Save as a versioned envelope, keep reading the legacy compressed string, validate on read, and set
  unreadable data aside rather than overwrite it.
- Add a downloadable JSON backup with its own `version`, restored only after strict validation and a
  preview, replacing (never merging with) the current plan after confirmation. Keep it separate from
  the paste-trips import, which stays lenient about formats and skips bad rows.

## Consequences

- A backup is plain text containing personal dates; the UI and privacy page say so.
- Unknown fields reject a backup, so a future version must add a reader rather than loosen the check.
- Restoring does not merge; users who want to add trips use Import.
