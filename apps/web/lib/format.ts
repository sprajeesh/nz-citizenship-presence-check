import { toDayNumber } from '@kcp/domain';

const UTC = 'UTC';
const FORMATS = {
  short: { day: 'numeric', month: 'short', year: 'numeric', timeZone: UTC },
  long: { day: 'numeric', month: 'long', year: 'numeric', timeZone: UTC },
  dayMonth: { day: 'numeric', month: 'short', timeZone: UTC },
  month: { month: 'long', year: 'numeric', timeZone: UTC },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

/** Format an ISO date for display. Always UTC so the result never shifts with the time zone. */
export function formatDate(iso: string, style: keyof typeof FORMATS = 'short'): string {
  return new Intl.DateTimeFormat('en-NZ', FORMATS[style]).format(
    new Date(toDayNumber(iso) * 86_400_000),
  );
}

export function plural(n: number, noun: string): string {
  return `${n} ${noun}${Math.abs(n) === 1 ? '' : 's'}`;
}
