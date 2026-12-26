import { Button } from '@/components/Button/Button';

export type SegmentedOption<T extends string> = { value: T; label: string; hint: string };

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
        <Button
          key={o.value}
          title={o.hint}
          variant={value === o.value ? 'primary' : 'segment'}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </Button>
      ))}
    </div>
  );
}
