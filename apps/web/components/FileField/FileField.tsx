import { useId } from 'react';
import { cn } from '@/lib/cn';
import {
  CONTROL_CLASS,
  FormField,
  controlBorder,
  describedBy,
} from '@/components/FormField/FormField';

export type FileFieldProps = {
  label: string;
  /** Called with the chosen file. The control is reset so the same file can be chosen again. */
  onFile: (file: File) => void;
  accept?: string;
  hint?: string;
  error?: string;
};

/** File picker with the same label, hint and error treatment as the other form controls. */
export function FileField({ label, onFile, accept, hint, error }: FileFieldProps) {
  const id = useId();
  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        type="file"
        accept={accept}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, { hint: Boolean(hint), error: Boolean(error) })}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
        className={cn(
          CONTROL_CLASS,
          controlBorder(Boolean(error)),
          'py-2 file:mr-3 file:rounded-control file:border-0 file:bg-surface-2 file:px-3 file:py-1.5 file:font-medium file:text-text',
        )}
      />
    </FormField>
  );
}
