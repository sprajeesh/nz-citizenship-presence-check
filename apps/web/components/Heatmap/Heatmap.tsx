import { useEffect, useRef, type KeyboardEvent } from 'react';
import { HeatmapMonth } from '@/components/HeatmapMonth/HeatmapMonth';
import type { Month } from '@/lib/calendar';

export type HeatmapProps = {
  months: Month[];
  selectedDate: string | null;
  /** The one tabbable date (roving tabindex). */
  focusDate: string;
  onSelect: (date: string) => void;
  /** Arrow keys ask the container to move the focus date by this many days. */
  onMove: (deltaDays: number) => void;
};

const KEY_DELTA: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

export function Heatmap({ months, selectedDate, focusDate, onSelect, onMove }: HeatmapProps) {
  const root = useRef<HTMLDivElement>(null);

  // Keep DOM focus on the focus date, but only while the user is already inside the grid.
  useEffect(() => {
    const el = root.current;
    if (!el || !el.contains(document.activeElement)) return;
    el.querySelector<HTMLElement>(`[data-date="${focusDate}"]`)?.focus();
  }, [focusDate]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const delta = KEY_DELTA[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    onMove(delta);
  }

  return (
    <div
      ref={root}
      role="group"
      aria-label="Application date calendar. Use arrow keys to move by day or week."
      onKeyDown={onKeyDown}
      className="flex gap-6 overflow-x-auto pb-2"
    >
      {months.map((month) => (
        <HeatmapMonth
          key={month.key}
          month={month}
          selectedDate={selectedDate}
          focusDate={focusDate}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
