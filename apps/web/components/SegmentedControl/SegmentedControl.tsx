import { cn } from '@/lib/cn';

export type SegmentedOption<T extends string> = { value: T; label: string };

export type SegmentedControlProps<T extends string> = {
  /** Accessible name of the group. */
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
};

/** A small set of mutually exclusive choices shown side by side; each is a toggle button. */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-control bg-surface-2 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-control rounded-control px-3 text-sm font-semibold transition-colors duration-150',
            value === o.value ? 'bg-accent text-accent-contrast' : 'text-text hover:bg-border',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
