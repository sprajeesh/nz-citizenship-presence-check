import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import {
  CONTROL_CLASS,
  FormField,
  controlBorder,
  describedBy,
} from '@/components/FormField/FormField';

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
};

export function TextField({
  label,
  value,
  onChange,
  error,
  hint,
  className,
  ...rest
}: TextFieldProps) {
  const id = useId();
  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, { hint: Boolean(hint), error: Boolean(error) })}
        className={cn(CONTROL_CLASS, controlBorder(Boolean(error)), className)}
        {...rest}
      />
    </FormField>
  );
}
