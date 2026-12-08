/** Days of physical presence required in each 12-month period. */
export const REQUIRED_DAYS_PER_PERIOD = 240;
/** Days of physical presence required across all five periods. */
export const REQUIRED_DAYS_TOTAL = 1350;
export const PERIOD_COUNT = 5;

/**
 * Edge-day convention (Immigration NZ does not fully publish how edge days are treated).
 *
 * - `false` (default): the departure day and the return day both count as PRESENT. Only the days
 *   strictly between them are absent.
 * - `true` ("strict counting"): the departure day counts as ABSENT, the return day as present.
 *
 * Callers choose with `Input.strictCounting`; leaving it undefined uses this default.
 */
export const DEFAULT_STRICT_COUNTING = false;
