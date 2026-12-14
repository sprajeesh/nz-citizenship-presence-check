import { RangeField } from '@/components/RangeField/RangeField';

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
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Drag a planned trip earlier or later and watch the calendar and verdict update.
      </p>
      {items.map((item) => (
        <RangeField
          key={item.id}
          label={`${item.label}: shift ${signed(item.offset)} ${Math.abs(item.offset) === 1 ? 'day' : 'days'}`}
          value={item.offset}
          min={-range}
          max={range}
          onChange={(offset) => onShift(item.id, offset)}
          onPointerUp={() => onShiftEnd(item.id)}
          onKeyUp={() => onShiftEnd(item.id)}
          onBlur={() => onShiftEnd(item.id)}
        />
      ))}
    </div>
  );
}
