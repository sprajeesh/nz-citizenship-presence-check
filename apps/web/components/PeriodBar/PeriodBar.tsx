import { Check, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export type PeriodBarProps = {
  label: string;
  caption?: string;
  value: number;
  required: number;
  /** 0..1 */
  fill: number;
  /** 0..1 position of the required-days line. */
  threshold: number;
  pass: boolean;
  /** e.g. "34 spare" */
  note: string;
};

export function PeriodBar({
  label,
  caption,
  value,
  required,
  fill,
  threshold,
  pass,
  note,
}: PeriodBarProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium">{label}</span>
        <span className={cn('flex items-center gap-1 tabular-nums', pass ? 'text-ok' : 'text-bad')}>
          <span aria-hidden="true">{pass ? <Check size={14} /> : <X size={14} />}</span>
          {value} / {required} days · {note}
        </span>
      </div>
      {caption ? <div className="text-xs text-muted">{caption}</div> : null}
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={required}
        aria-valuenow={Math.min(value, required)}
        aria-valuetext={`${value} of ${required} days, ${pass ? 'requirement met' : 'requirement not met'}`}
        className="relative mt-1 h-3 overflow-hidden rounded-full bg-surface-2"
      >
        <div
          className={cn(
            'h-full rounded-full motion-safe:transition-[width]',
            pass ? 'bg-ok' : 'bg-bad',
          )}
          style={{ width: `${fill * 100}%` }}
        />
        <div
          aria-hidden="true"
          data-testid="threshold"
          className="absolute inset-y-0 w-0.5 bg-text"
          style={{ left: `${threshold * 100}%` }}
        />
      </div>
    </div>
  );
}
