import type { Timeline } from '@/lib/timeline';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/cn';

export type TimelineStripProps = { timeline: Timeline };

const KIND: Record<string, string> = {
  present: 'bg-ok',
  absent:
    'bg-na-bg [background-image:repeating-linear-gradient(45deg,transparent_0_4px,var(--na)_4px_5px)]',
  'before-residence': 'bg-surface-2',
};

export function TimelineStrip({ timeline }: TimelineStripProps) {
  return (
    <figure className="flex flex-col gap-1">
      <div
        role="img"
        aria-label={timeline.summary}
        className="relative flex h-6 overflow-hidden rounded-cell border border-border"
      >
        {timeline.segments.map((s) => (
          <div
            key={s.start}
            data-kind={s.kind}
            title={`${s.kind === 'present' ? 'In NZ' : s.kind === 'absent' ? 'Abroad' : 'Before residence'}: ${formatDate(s.start)} to ${formatDate(s.end)}`}
            className={cn('h-full', KIND[s.kind])}
            style={{ width: `${s.widthPct}%` }}
          />
        ))}
        {timeline.boundaries.map((b) => (
          <span
            key={b}
            aria-hidden="true"
            data-testid="boundary"
            className="absolute inset-y-0 w-px bg-text/60"
            style={{ left: `${b}%` }}
          />
        ))}
      </div>
      <figcaption className="flex justify-between text-xs text-muted">
        <span>{formatDate(timeline.from)}</span>
        <span>Hatched = outside NZ</span>
        <span>{formatDate(timeline.to)}</span>
      </figcaption>
    </figure>
  );
}
