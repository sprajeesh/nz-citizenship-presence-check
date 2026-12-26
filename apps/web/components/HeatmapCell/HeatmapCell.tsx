import { AlertTriangle, Check, Star, X } from 'lucide-react';
import type { CellModel } from '@/lib/analysis';
import { cn } from '@/lib/cn';

export type HeatmapCellProps = {
  cell: CellModel;
  selected: boolean;
  /** Roving tabindex: only one cell in the grid is tabbable. */
  tabbable: boolean;
  onSelect: (date: string) => void;
};

const STYLE: Record<CellModel['status'], string> = {
  eligible: 'bg-ok-bg text-ok border-ok',
  thin: 'bg-warn-bg text-warn border-warn',
  ineligible: 'bg-bad-bg text-bad border-bad/50',
  // Diagonal hatching so "unavailable" never relies on colour alone.
  unavailable:
    'bg-na-bg text-na border-border [background-image:repeating-linear-gradient(45deg,transparent_0_4px,var(--border)_4px_5px)]',
};

const ICON = {
  eligible: <Check size={12} />,
  thin: <AlertTriangle size={12} />,
  ineligible: <X size={12} />,
  unavailable: null,
} as const;

export function HeatmapCell({ cell, selected, tabbable, onSelect }: HeatmapCellProps) {
  const notes = [
    cell.isBest && 'best date',
    cell.isPlanned && 'planned trip',
    cell.isToday && 'today',
  ]
    .filter(Boolean)
    .join(', ');
  const label = notes ? `${cell.label}, ${notes}` : cell.label;
  return (
    <button
      type="button"
      data-date={cell.date}
      data-status={cell.status}
      tabIndex={tabbable ? 0 : -1}
      aria-pressed={selected}
      aria-label={label}
      title={`${label}. Select to see the details.`}
      onClick={() => onSelect(cell.date)}
      className={cn(
        'relative flex aspect-square motion-safe:transition-colors motion-safe:duration-300 min-h-9 flex-col items-center justify-center rounded-cell border text-xs leading-none',
        STYLE[cell.status],
        cell.isToday && 'outline outline-2 outline-offset-1 outline-text',
        selected && 'ring-2 ring-accent ring-offset-1',
      )}
    >
      <span>{Number(cell.date.slice(8))}</span>
      <span aria-hidden="true" className="mt-0.5 h-3">
        {cell.isBest ? <Star size={12} fill="currentColor" /> : ICON[cell.status]}
      </span>
      {cell.isPlanned ? (
        <span
          aria-hidden="true"
          className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-accent"
        />
      ) : null}
    </button>
  );
}
