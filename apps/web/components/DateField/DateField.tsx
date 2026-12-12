import { useId } from 'react';
import { cn } from '@/lib/cn';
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
  onChange: (iso: string) => void;
  error?: string;
  /** Mark invalid without a message (the message is shown elsewhere). */
  invalid?: boolean;
  hideLabel?: boolean;
  /** Helper text shown under the input. */
  hint?: string;
};

/**
 * Native date input: gives a picker and typed entry in the user's locale, and always reports ISO.
 */
export function DateField({
  label,
  value,
  onChange,
  error,
  invalid,
  hideLabel,
  hint,
}: DateFieldProps) {
  const id = useId();
  const isInvalid = Boolean(error || invalid);
  return (
    <FormField id={id} label={label} hint={hint} error={error} hideLabel={hideLabel}>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={isInvalid ? true : undefined}
        aria-describedby={describedBy(id, { hint: Boolean(hint), error: Boolean(error) })}
        className={cn(CONTROL_CLASS, controlBorder(isInvalid))}
      />
    </FormField>
  );
}
