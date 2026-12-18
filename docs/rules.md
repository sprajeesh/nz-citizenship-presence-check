# Presence rules as implemented

All logic lives in `packages/domain` (`@kcp/domain`), which the web app imports. This page lets a
reader audit that logic against the sources.

## Sources

> The citations below were written from memory and have not been checked against the primary
> sources. Verify them before relying on this page.

- Citizenship Act 1977, section 8 (citizenship by grant: residence and presence requirements).
- govt.nz, "Presence requirements for citizenship by grant" and the self-check tool:
  https://www.govt.nz/browse/passports-citizenship-and-identity/nz-citizenship/
- Department of Internal Affairs / Immigration New Zealand guidance (confirm current wording before
  relying on this tool; rules may change).

> Planning aid only, not legal advice or an official assessment. Any eligibility date shown is only a
> calculation: double-check it in the [official NZ presence calculator](https://www.govt.nz/browse/passports-citizenship-and-identity/nz-citizenship/) before you start your
> application.

## The test

For an application date `D`:

1. Take the five years before `D` as five consecutive 12-month periods counted backwards from `D`.
   Period 1 ends at `D`, period 2 ends one year before `D`, and so on. Period _i_ is
   `[D − i years, D − (i−1) years)`: start inclusive, end exclusive.
2. Count the days physically in New Zealand in each period. Days before the residence visa start
   date do not count.
3. Eligible only if **every** period has at least **240** days **and** the five periods total at
   least **1,350** days.
4. `margin = min(lowestPeriod − 240, total − 1350)`. Eligible means `margin ≥ 0`.

Constants: `REQUIRED_DAYS_PER_PERIOD`, `REQUIRED_DAYS_TOTAL` in `src/rules/constants.ts`.

## Counting days

- Default: the departure day and the return day both count as present; only days strictly between
  are absent.
- Strict counting (`strictCounting: true`): the departure day counts as absent, the return day as
  present. Immigration NZ's handling of edge days is not fully published, so this is a setting.
  Strict counting can only lower the margin.
- Trips are turned into absent day ranges, then overlapping or touching ranges are merged, so a day
  is never counted absent twice. Under default counting a return day that is also the next
  departure day stays present.
- A trip returning before it departs is rejected (`TripError`).
- Planned trips count exactly like past trips. Days that are not inside any trip count as present.
  In the trip form, the toggle is off by default and switches on by itself when both dates are
  today or later (the user can switch it off). It can be turned on by hand only while the return date
  is today or later, and switches off when a date change leaves the trip not wholly in the future.
  Saved trips are never rewritten.

## Dates

- Dates are integer UTC day numbers (`src/calendar/dates.ts`); ISO `YYYY-MM-DD` is parsed and formatted only
  at the edges, so results do not depend on the machine's time zone (CI runs the suite under
  `Pacific/Auckland` and `America/Los_Angeles`).
- Subtracting a year from 29 February gives 28 February.

## Date status

- `unavailable`: the date is before the residence start, or falls on an absent day of a trip.
- `eligible` / `ineligible`: otherwise, by the test above.
- `blamedTripIds`: trips overlapping the failing period(s); for a failing total, any period.

## Choosing dates

`findWindows` is in `src/windows.ts`, `bestDate` in `src/best-date.ts`, `nextEligible` in `src/scan.ts`.
The web app's verdict follows the earliest window (ADR 0007).

- `findWindows`: runs of consecutive eligible dates with `margin ≥ minMargin`.
- `bestDate`: highest margin; among ties, the middle date of the longest run of tied dates (earliest
  run if equal), keeping the choice away from window edges.
- `nextEligible`: first eligible date from a start date, up to `maxYears` ahead.

## Worked example

Residence start 2019-04-05, trips 2022-03-12→2022-05-21, 2023-02-07→2023-08-14,
2025-08-16→2025-10-07, plus a planned trip 2026-11-25→2027-03-25. The window is 2027-04-10 to
2027-06-13 (margin 6 at best, centred on 2027-05-12). See `tests/evaluate.test.ts` and
`tests/scan.test.ts` in the domain package.

## Dashboard presentation (not rules)

`apps/web/lib/dashboard.ts` words and subtracts engine outputs; it decides nothing about
eligibility. Presentation-only thresholds, which do not affect any date:

- Status "approaching": today does not meet the tests but the engine's earliest date is within 90
  days (`APPROACHING_DAYS`).
- Amber instead of red on a progress bar: shortfall of at most 30 days (`CLOSE_SHORTFALL`).
- "Earliest potential date" is `nextEligible(input, today, 10, 0)`; the "buffered planning date" is
  `nextEligible(input, today, 10, buffer)`. The buffer is a minimum margin in spare days, not days
  added to a date.
- "What if I travel again?" runs `nextEligible` and `evaluate` on the recorded trips plus one
  hypothetical trip held in component state only.
- Days outside New Zealand per period are derived as `calendar days − days before residence start −
daysPresent`; per-trip figures reuse `absentInterval` and `overlapDays`.
