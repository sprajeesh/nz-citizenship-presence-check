import { useId } from 'react';
import { cn } from '@/lib/cn';

export type DateFieldProps = {
  label: string;
  /** ISO `YYYY-MM-DD`, or empty. */
  value: string;
  onChange: (iso: string) => void;
  error?: string;
  /** Mark invalid without a message (the message is shown elsewhere). */
  invalid?: boolean;
  hideLabel?: boolean;
};

/**
 * Native date input: gives a picker and typed entry in the user's locale, and always reports ISO.
 */
export function DateField({ label, value, onChange, error, invalid, hideLabel }: DateFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={cn('text-sm font-medium', hideLabel && 'sr-only')}>
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error || invalid ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'min-h-10 rounded-lg border bg-surface px-3 text-sm',
          error || invalid ? 'border-bad' : 'border-border',
        )}
      />
      {error ? (
        <p id={errorId} className="text-sm text-bad">
          {error}
        </p>
      ) : null}
    </div>
  );
}
