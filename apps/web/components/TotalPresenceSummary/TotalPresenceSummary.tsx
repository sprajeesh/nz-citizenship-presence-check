import { Callout } from '@/components/Callout/Callout';
import { PresenceProgressIndicator } from '@/components/PresenceProgressIndicator/PresenceProgressIndicator';
import type { TotalBreakdown } from '@/lib/dashboard';
import { plural } from '@/lib/format';

export type TotalPresenceSummaryProps = { total: TotalBreakdown; allPeriodsPass: boolean };

export function TotalPresenceSummary({ total, allPeriodsPass }: TotalPresenceSummaryProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-3xl font-bold tabular-nums">
        {total.present.toLocaleString('en-NZ')}{' '}
        <span className="text-lg font-medium text-muted">
          / {total.required.toLocaleString('en-NZ')} days
        </span>
      </p>
      <PresenceProgressIndicator
        label="Total across the five periods"
        value={total.present}
        required={total.required}
        tone={total.tone}
        status={total.pass ? 'Reached' : `${plural(-total.spare, 'day')} remaining`}
      />
      <p className="text-sm">
        {total.percent}% of the requirement. {total.summary}
      </p>
      {total.pass && !allPeriodsPass ? (
        <Callout>
          The five-year total is reached, but at least one annual requirement is not. Both must be
          met.
        </Callout>
      ) : null}
    </div>
  );
}
