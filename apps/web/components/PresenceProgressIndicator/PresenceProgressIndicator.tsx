import { Check, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { Tone } from '@/lib/dashboard';

export type PresenceProgressIndicatorProps = {
  label: string;
  value: number;
  required: number;
  tone: Tone;
  /** Text shown after the numbers, e.g. "Passed" or "30 days short". */
  status: string;
  /** The bar's full width in days; defaults to whichever is larger of value and required. */
  max?: number;
};

const FILL: Record<Tone, string> = {
  ok: 'bg-ok',
  warn: 'bg-warn',
  bad: 'bg-bad',
  neutral: 'bg-muted',
};
const TEXT: Record<Tone, string> = {
  ok: 'text-ok',
  warn: 'text-warn',
  bad: 'text-bad',
  neutral: 'text-muted',
};

/** One value against its requirement, with a marker at the requirement. Status is also in words. */
export function PresenceProgressIndicator({
  label,
  value,
  required,
  tone,
  status,
  max,
}: PresenceProgressIndicatorProps) {
  const full = Math.max(max ?? Math.max(value, required), 1);
  const pass = tone === 'ok';
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className={cn('flex items-center gap-1 tabular-nums', TEXT[tone])}>
          <span aria-hidden="true">{pass ? <Check size={14} /> : <X size={14} />}</span>
          {value.toLocaleString('en-NZ')} / {required.toLocaleString('en-NZ')} days · {status}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={full}
        aria-valuenow={Math.min(Math.max(value, 0), full)}
        aria-valuetext={`${value} of ${required} days required. ${status}`}
        className="relative mt-1.5 h-3 overflow-hidden rounded-full bg-surface-2"
      >
        <div
          className={cn('h-full rounded-full motion-safe:transition-[width]', FILL[tone])}
          style={{ width: `${Math.min(100, (Math.max(value, 0) / full) * 100)}%` }}
        />
        <div
          aria-hidden="true"
          data-testid="requirement-marker"
          className="absolute inset-y-0 w-0.5 bg-text"
          style={
            required >= full
              ? { right: 0 } // keep the marker inside the track when the requirement is the full width
              : { left: `${(required / full) * 100}%` }
          }
        />
      </div>
    </div>
  );
}
