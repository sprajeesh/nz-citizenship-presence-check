import { useId } from 'react';

export type ToggleProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
  disabled?: boolean;
};

export function Toggle({ label, checked, onChange, hint, disabled }: ToggleProps) {
  const id = useId();
  return (
    <div className="flex min-h-control items-start justify-between gap-4">
      <label
        htmlFor={id}
        className={`text-sm ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
      >
        <span className="font-medium">{label}</span>
        {hint ? <span className="block text-muted">{hint}</span> : null}
      </label>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="relative mt-0.5 h-6 w-11 shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 appearance-none rounded-full border border-border-strong bg-surface-2 transition-colors duration-150 after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-muted after:transition-transform after:duration-150 after:content-[''] checked:border-accent checked:bg-accent checked:after:translate-x-5 checked:after:bg-accent-contrast hover:border-muted"
      />
    </div>
  );
}
