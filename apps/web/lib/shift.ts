import { fromDayNumber, toDayNumber } from '@kcp/domain';

/** Move an ISO date by a whole number of days. */
export function shiftIso(iso: string, days: number): string {
  return fromDayNumber(toDayNumber(iso) + days);
}
