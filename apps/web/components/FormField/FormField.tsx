import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Shared look for text-like controls: 44px tall, visible boundary, clear hover and focus. */
export const CONTROL_CLASS =
  'min-h-control w-full rounded-control border bg-bg px-3 text-base text-text transition-colors duration-150 hover:border-muted focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm';

export const controlBorder = (invalid: boolean) =>
  invalid ? 'border-bad' : 'border-border-strong';

/** Space-separated ids for `aria-describedby`, matching the ids `FormField` renders. */
export function describedBy(id: string, parts: { hint?: boolean; error?: boolean }) {
  return (
    [parts.hint && `${id}-hint`, parts.error && `${id}-error`].filter(Boolean).join(' ') ||
    undefined
  );
}

export type FormFieldProps = {
  /** The control's id; the label points at it. */
  id: string;
  label: string;
  hint?: string;
  error?: string;
  hideLabel?: boolean;
  /** Shown at the right of the label row, e.g. the current value of a slider. */
  labelAside?: ReactNode;
  children: ReactNode;
};

/** Label, control, helper text and error message with consistent spacing. */
export function FormField({
  id,
  label,
  hint,
  error,
  hideLabel,
  labelAside,
  children,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {labelAside ? (
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={id} className="text-sm font-medium">
            {label}
          </label>
          {labelAside}
        </div>
      ) : (
        <label htmlFor={id} className={cn('text-sm font-medium', hideLabel && 'sr-only')}>
          {label}
        </label>
      )}
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-medium text-bad">
          {error}
        </p>
      ) : null}
    </div>
  );
}
