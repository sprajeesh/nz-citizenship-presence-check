import { useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import {
  CONTROL_CLASS,
  FormField,
  controlBorder,
  describedBy,
} from '@/components/FormField/FormField';

export type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  /** Monospace text, for pasted data. */
  mono?: boolean;
};

/** Multi-line text control with the same label, hint, error and states as `TextField`. */
export function TextArea({
  label,
  value,
  onChange,
  error,
  hint,
  mono,
  className,
  ...rest
}: TextAreaProps) {
  const id = useId();
  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, { hint: Boolean(hint), error: Boolean(error) })}
        className={cn(
          CONTROL_CLASS,
          controlBorder(Boolean(error)),
          'py-2.5',
          mono && 'font-mono',
          className,
        )}
        {...rest}
      />
    </FormField>
  );
}
