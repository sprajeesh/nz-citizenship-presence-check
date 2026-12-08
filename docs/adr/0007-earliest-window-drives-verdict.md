# 0007. The earliest eligible window drives the verdict

Status: Accepted. Date: 2026-12-08.

## Context

A scan can contain several windows. A later one may have a bigger margin: with the example data a 24-month range also contains 10 Apr to 8 Dec 2028 with 18 days to spare.

## Decision

The headline verdict and the starred best date come from the earliest window, and later windows are shown on the calendar. The best date is the highest-margin date inside that window (`apps/web/lib/analysis.ts`).

## Consequences

People see the soonest date they can apply, not a distant safer one. The detail text says how many other windows exist.
