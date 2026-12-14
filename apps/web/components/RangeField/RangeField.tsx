import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { FormField, describedBy } from '@/components/FormField/FormField';

export type RangeFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'onChange' | 'value' | 'min' | 'max'
> & {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  hint?: string;
  /** Spoken value, e.g. "5 days". */
  valueText?: string;
  /** Visible current value at the right of the label (hidden from assistive tech). */
  display?: ReactNode;
  /** Labels for the two ends of the slider. */
  scale?: [string, string];
};

/** Slider with the same label and hint treatment as the other form controls. */
export function RangeField({
  label,
  value,
  min,
  max,
  onChange,
  hint,
  valueText,
  display,
  scale,
  className,
  ...rest
}: RangeFieldProps) {
  const id = useId();
  return (
    <FormField
      id={id}
      label={label}
      hint={hint}
      labelAside={
        display ? (
          <span aria-hidden="true" className="text-sm font-semibold">
            {display}
          </span>
        ) : undefined
      }
    >
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby={describedBy(id, { hint: Boolean(hint) })}
        aria-valuetext={valueText}
        className={cn('h-control w-full cursor-pointer accent-accent', className)}
        {...rest}
      />
      {scale ? (
        <div className="flex justify-between text-xs text-muted" aria-hidden="true">
          <span>{scale[0]}</span>
          <span>{scale[1]}</span>
        </div>
      ) : null}
    </FormField>
  );
}
