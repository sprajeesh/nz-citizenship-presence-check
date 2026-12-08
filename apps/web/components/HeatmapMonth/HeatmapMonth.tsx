import { HeatmapCell } from '@/components/HeatmapCell/HeatmapCell';
import type { Month } from '@/lib/calendar';

export type HeatmapMonthProps = {
  month: Month;
  selectedDate: string | null;
  focusDate: string;
  onSelect: (date: string) => void;
};

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function HeatmapMonth({ month, selectedDate, focusDate, onSelect }: HeatmapMonthProps) {
  return (
    <section aria-label={month.title} className="min-w-[17rem]">
      <h3 className="mb-1 text-sm font-semibold">{month.title}</h3>
      <div className="grid grid-cols-7 gap-1" aria-hidden="true">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="text-center text-[10px] text-muted">
            {d}
          </span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: month.blanks }, (_, i) => (
          <span key={`b${i}`} aria-hidden="true" />
        ))}
        {month.cells.map((cell) => (
          <HeatmapCell
            key={cell.date}
            cell={cell}
            selected={cell.date === selectedDate}
            tabbable={cell.date === focusDate}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}
