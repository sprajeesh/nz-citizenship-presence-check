import type { ReactNode } from 'react';
import { CalendarCheck } from 'lucide-react';
import { EligibilityStatus } from '@/components/EligibilityStatus/EligibilityStatus';
import { cn } from '@/lib/cn';
import type { StatusView, Tone } from '@/lib/dashboard';
import { plural } from '@/lib/format';

export type AssessmentStats = {
  presentDays: number;
  absentDays: number;
  trips: number;
  planned: number;
  /** "12 Dec 2021 to 11 Dec 2026" */
  period: string;
  /** Wording for the date those figures are counted to, e.g. "today". */
  asOf: string;
};

export type PresenceAssessmentCardProps = {
  status: StatusView;
  /** Earliest potential application date, formatted; null when none was found. */
  earliestDate: string | null;
  /** e.g. "in about 4 months" */
  earliestDistance?: string;
  noDateReason: string;
  stats: AssessmentStats;
  disclaimer: string;
  actions: ReactNode;
};

const BORDER: Record<Tone, string> = {
  ok: 'border-ok',
  warn: 'border-warn',
  bad: 'border-border-strong',
  neutral: 'border-border',
};

function Stat({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="rounded-control bg-surface-2 p-3">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums">{value}</dd>
      {note ? <dd className="text-xs text-muted">{note}</dd> : null}
    </div>
  );
}

/** The top-of-dashboard summary: status, the earliest date as the hero, and headline numbers. */
export function PresenceAssessmentCard({
  status,
  earliestDate,
  earliestDistance,
  noDateReason,
  stats,
  disclaimer,
  actions,
}: PresenceAssessmentCardProps) {
  return (
    <section
      aria-labelledby="assessment-heading"
      className={cn(
        'flex flex-col gap-5 rounded-card border bg-surface p-5 sm:p-6',
        BORDER[status.tone],
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="assessment-heading" className="text-lg font-semibold">
          Presence assessment
        </h2>
        <EligibilityStatus status={status.status} tone={status.tone} label={status.label} />
      </div>

      <div aria-live="polite" data-testid="assessment-status">
        <p className="text-base font-medium">{status.headline}</p>
        <p className="text-sm text-muted">{status.detail}</p>
      </div>

      <div className="rounded-card bg-surface-2 p-4 sm:p-5">
        <p className="flex items-center gap-2 text-sm font-medium text-muted">
          <CalendarCheck size={16} aria-hidden="true" />
          Earliest potential application date
        </p>
        {earliestDate ? (
          <>
            <p className="mt-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {earliestDate}
            </p>
            {earliestDistance ? <p className="text-sm text-muted">{earliestDistance}</p> : null}
          </>
        ) : (
          <p className="mt-1 text-base">{noDateReason}</p>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label={`Days in NZ ${stats.asOf}`}
          value={stats.presentDays}
          note="of the last 5 years"
        />
        <Stat label="Days outside NZ" value={stats.absentDays} note="in the same period" />
        <Stat
          label="Trips recorded"
          value={stats.trips}
          note={stats.planned ? `${plural(stats.planned, 'planned trip')}` : undefined}
        />
        <Stat label="Counting period" value={<span className="text-sm">{stats.period}</span>} />
      </dl>

      <p className="text-xs text-muted">{disclaimer}</p>
      {actions}
    </section>
  );
}
