import { useId } from 'react';

export type WhatIfItem = { id: string; label: string; offset: number };

export type WhatIfPanelProps = {
  items: WhatIfItem[];
  /** Maximum shift either way, in days. */
  range?: number;
  onShift: (id: string, offset: number) => void;
  onShiftEnd: (id: string) => void;
};

const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

export function WhatIfPanel({ items, range = 60, onShift, onShiftEnd }: WhatIfPanelProps) {
  const uid = useId();
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Drag a planned trip earlier or later and watch the calendar and verdict update.
      </p>
      {items.map((item) => {
        const id = `${uid}-${item.id}`;
        return (
          <div key={item.id} className="flex flex-col gap-1">
            <label htmlFor={id} className="text-sm font-medium">
              {item.label}: shift {signed(item.offset)}{' '}
              {Math.abs(item.offset) === 1 ? 'day' : 'days'}
            </label>
            <input
              id={id}
              type="range"
              min={-range}
              max={range}
              step={1}
              value={item.offset}
              onChange={(e) => onShift(item.id, Number(e.target.value))}
              onPointerUp={() => onShiftEnd(item.id)}
              onKeyUp={() => onShiftEnd(item.id)}
              onBlur={() => onShiftEnd(item.id)}
              className="h-control w-full cursor-pointer accent-[var(--accent)]"
            />
          </div>
        );
      })}
    </div>
  );
}
