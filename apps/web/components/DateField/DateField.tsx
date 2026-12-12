import { CalendarDays } from 'lucide-react';
import { useId, type ChangeEventHandler, type Ref } from 'react';
import { cn } from '@/lib/cn';
import {
  CONTROL_CLASS,
  FormField,
  controlBorder,
  describedBy,
} from '@/components/FormField/FormField';

export type DateFieldProps = {
  label: string;
  /** What the text box shows, e.g. `12/03/2022`. */
  text: string;
  onTextChange: (text: string) => void;
  onBlur: () => void;
  /** ISO value for the native picker behind the calendar button. */
  pickerValue: string;
  onPickerChange: (iso: string) => void;
  onOpenPicker: () => void;
  textRef: Ref<HTMLInputElement>;
  pickerRef: Ref<HTMLInputElement>;
  /** Message shown under the field. */
  error?: string;
  /** Mark invalid even without a message of its own (a form-level message explains it). */
  invalid?: boolean;
  hideLabel?: boolean;
  /** Helper text shown under the input. */
  hint?: string;
  /** Extra element id(s) that explain why the field is invalid. */
  describedByExtra?: string;
  required?: boolean;
};

export const DATE_FORMAT_HINT = 'Format: DD/MM/YYYY';

/**
 * Typed day-first date (DD/MM/YYYY) with a calendar button. Purely presentational: the text,
 * parsing and picker behaviour come from `DateFieldContainer`.
 */
export function DateField({
  label,
  text,
  onTextChange,
  onBlur,
  pickerValue,
  onPickerChange,
  onOpenPicker,
  textRef,
  pickerRef,
  error,
  invalid,
  hideLabel,
  hint = DATE_FORMAT_HINT,
  describedByExtra,
  required,
}: DateFieldProps) {
  const id = useId();
  const isInvalid = Boolean(error || invalid);
  const onChange: ChangeEventHandler<HTMLInputElement> = (e) => onTextChange(e.target.value);
  return (
    <FormField id={id} label={label} hint={hint} error={error} hideLabel={hideLabel}>
      <div className="relative">
        <input
          id={id}
          ref={textRef}
          type="text"
          inputMode="text"
          autoComplete="off"
          placeholder="DD/MM/YYYY"
          value={text}
          onChange={onChange}
          onBlur={onBlur}
          aria-required={required || undefined}
          aria-invalid={isInvalid ? true : undefined}
          aria-describedby={
            [
              describedBy(id, { hint: Boolean(hint), error: Boolean(error) }),
              isInvalid && describedByExtra,
            ]
              .filter(Boolean)
              .join(' ') || undefined
          }
          className={cn(CONTROL_CLASS, controlBorder(isInvalid), 'pr-12')}
        />
        <button
          type="button"
          onClick={onOpenPicker}
          aria-label={`Choose ${label.toLowerCase()} from a calendar`}
          className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-control text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-text"
        >
          <CalendarDays size={18} aria-hidden="true" />
        </button>
        {/* Native picker only; the typed text above is the accessible control. */}
        <input
          ref={pickerRef}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          value={pickerValue}
          onChange={(e) => onPickerChange(e.target.value)}
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-0"
        />
      </div>
    </FormField>
  );
}
