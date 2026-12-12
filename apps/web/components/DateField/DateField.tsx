import { CalendarDays } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { fromInputText, toInputText } from '@/lib/dateInput';
import {
  CONTROL_CLASS,
  FormField,
  controlBorder,
  describedBy,
} from '@/components/FormField/FormField';

export type DateFieldProps = {
  label: string;
  /** ISO `YYYY-MM-DD`, or empty. */
  value: string;
  /** Called with ISO, or empty when the text is blank or not (yet) a valid date. */
  onChange: (iso: string) => void;
  error?: string;
  /** Mark invalid without a message (the message is shown elsewhere). */
  invalid?: boolean;
  hideLabel?: boolean;
  /** Helper text shown under the input. */
  hint?: string;
  /** Extra element id(s) that explain why the field is invalid, e.g. a form-level message. */
  describedByExtra?: string;
  /** On blur, put back the last valid date if the text cannot be read. */
  revertOnInvalid?: boolean;
  /** Exposed to assistive technology; validation messages stay custom. */
  required?: boolean;
};

export const DATE_FORMAT_HINT = 'Format: DD/MM/YYYY';
const FORMAT_ERROR = 'Enter a real date as DD/MM/YYYY, for example 12/03/2022.';

/**
 * Typed entry in New Zealand day-first order (DD/MM/YYYY) plus a calendar button that opens the
 * browser's date picker. Always reports ISO. A visible message explains unreadable text.
 */
export function DateField({
  label,
  value,
  onChange,
  error,
  invalid,
  hideLabel,
  hint = DATE_FORMAT_HINT,
  describedByExtra,
  revertOnInvalid,
  required,
}: DateFieldProps) {
  const id = useId();
  const pickerRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLInputElement>(null);
  const lastValid = useRef(value);
  if (value) lastValid.current = value;
  const [text, setText] = useState(() => toInputText(value));
  const [seen, setSeen] = useState(value);
  const [touched, setTouched] = useState(false);

  // Follow outside changes (example data, picker, editing another trip) but never overwrite
  // half-typed text that currently maps to the same value.
  if (value !== seen) {
    setSeen(value);
    if ((fromInputText(text) ?? '') !== value) setText(toInputText(value));
  }

  const unreadable = text.trim() !== '' && fromInputText(text) === null;
  const formatError =
    unreadable && (touched || Boolean(error || invalid)) ? FORMAT_ERROR : undefined;
  const shownError = formatError ?? error;
  const isInvalid = Boolean(shownError || invalid);

  function openPicker() {
    const el = pickerRef.current;
    if (!el) return;
    // The picker input is invisible, so fall back to the visible text field, never to it.
    try {
      if (typeof el.showPicker === 'function') el.showPicker();
      else textRef.current?.focus();
    } catch {
      textRef.current?.focus();
    }
  }

  return (
    <FormField id={id} label={label} hint={hint} error={shownError} hideLabel={hideLabel}>
      <div className="relative">
        <input
          id={id}
          ref={textRef}
          type="text"
          inputMode="text"
          autoComplete="off"
          placeholder="DD/MM/YYYY"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const iso = fromInputText(e.target.value) ?? '';
            if (iso !== value) onChange(iso);
          }}
          onBlur={() => {
            setTouched(true);
            if (revertOnInvalid && unreadable && lastValid.current) {
              setText(toInputText(lastValid.current));
              if (lastValid.current !== value) onChange(lastValid.current);
            }
          }}
          aria-required={required || undefined}
          aria-invalid={isInvalid ? true : undefined}
          aria-describedby={
            [
              describedBy(id, { hint: Boolean(hint), error: Boolean(shownError) }),
              isInvalid && describedByExtra,
            ]
              .filter(Boolean)
              .join(' ') || undefined
          }
          className={cn(CONTROL_CLASS, controlBorder(isInvalid), 'pr-12')}
        />
        <button
          type="button"
          onClick={openPicker}
          aria-label={`Choose ${label.toLowerCase()} from a calendar`}
          className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-control text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-text"
        >
          <CalendarDays size={18} aria-hidden="true" />
        </button>
        {/* Native picker only; typed text above is the accessible control. */}
        <input
          ref={pickerRef}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-0"
        />
      </div>
    </FormField>
  );
}
