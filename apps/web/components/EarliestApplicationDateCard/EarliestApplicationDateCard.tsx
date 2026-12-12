import { Card } from '@/components/Card/Card';
import { Badge } from '@/components/Badge/Badge';
import type { Breakdown, EarliestDates } from '@/lib/dashboard';
import { describeDistance, periodSpan } from '@/lib/dashboard';
import { formatDate, plural } from '@/lib/format';
import { REQUIRED_DAYS_TOTAL } from '@kcp/domain';

export type EarliestApplicationDateCardProps = {
  dates: EarliestDates;
  atEarliest: Breakdown | null;
  today: string;
  searchYears: number;
  strictCounting: boolean;
};

/** The earliest date in detail, and how it compares with the buffered planning date. */
export function EarliestApplicationDateCard({
  dates,
  atEarliest,
  today,
  searchYears,
  strictCounting,
}: EarliestApplicationDateCardProps) {
  const { earliest, buffered, buffer } = dates;
  const passed = atEarliest?.periods.filter((p) => p.pass).length ?? 0;
  return (
    <Card
      title="Earliest potential application date"
      description="Based on the information entered and the counting settings below."
    >
      {earliest && atEarliest ? (
        <div className="flex flex-col gap-4">
          <p className="text-2xl font-bold">
            {formatDate(earliest.date, 'long')}{' '}
            <span className="text-base font-medium text-muted">
              {describeDistance(today, earliest.date)}
            </span>
          </p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted">Five-year period counted</dt>
              <dd className="font-medium">{periodSpan(atEarliest)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Days in New Zealand then</dt>
              <dd className="font-medium tabular-nums">
                {atEarliest.total.present.toLocaleString('en-NZ')} of{' '}
                {REQUIRED_DAYS_TOTAL.toLocaleString('en-NZ')} needed
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Annual requirements</dt>
              <dd className="font-medium">{passed} of 5 years met</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Day counting</dt>
              <dd className="font-medium">
                {strictCounting
                  ? 'Strict (departure day outside)'
                  : 'Departure and return days count as present'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Safety buffer applied</dt>
              <dd className="font-medium">
                {buffer > 0 ? 'No: this is the unbuffered date' : 'None configured'}
              </dd>
            </div>
            {dates.windowEnd ? (
              <div>
                <dt className="text-xs text-muted">Stays qualifying</dt>
                <dd className="font-medium">
                  {dates.windowOpenEnded
                    ? `Until at least ${formatDate(dates.windowEnd)}`
                    : `Until ${formatDate(dates.windowEnd)}`}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      ) : (
        <p>
          No date meeting the presence tests was found in the next {searchYears} years with the
          trips entered. Check that your dates are correct, or remove planned trips to see their
          effect.
        </p>
      )}

      <section aria-labelledby="comparison-heading" className="mt-5 border-t border-border pt-4">
        <h3 id="comparison-heading" className="text-base font-semibold">
          Earliest date or buffered date
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-control bg-surface-2 p-3">
            <Badge>Earliest potential</Badge>
            <p className="mt-2 text-lg font-semibold">
              {earliest ? formatDate(earliest.date, 'long') : 'Not found'}
            </p>
            <p className="text-sm text-muted">The first day all requirements are met.</p>
          </div>
          <div className="rounded-control bg-surface-2 p-3">
            <Badge tone="neutral">Buffered planning date</Badge>
            <p className="mt-2 text-lg font-semibold">
              {buffer === 0
                ? 'No buffer set'
                : buffered
                  ? formatDate(buffered.date, 'long')
                  : 'Not found'}
            </p>
            <p className="text-sm text-muted">
              {buffer === 0
                ? 'Set a safety buffer in the settings to compare.'
                : `The first day you would have at least ${plural(buffer, 'spare day')} beyond every requirement.`}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          {buffer > 0 && earliest && buffered
            ? buffered.date === earliest.date
              ? 'Both dates are the same: you already have your buffer on the first qualifying day.'
              : `The buffered date is ${plural(
                  Math.round((Date.parse(buffered.date) - Date.parse(earliest.date)) / 86_400_000),
                  'day',
                )} later. Both come from the same day-by-day check; the buffer only asks for spare days.`
            : 'The buffer is your own cushion in case a date is counted differently from your assumptions. It is not an official requirement.'}
        </p>
      </section>
    </Card>
  );
}
