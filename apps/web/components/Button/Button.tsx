import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-accent-contrast hover:bg-accent-hover',
  secondary:
    'border border-border-strong bg-surface-2 text-text hover:border-muted hover:bg-border',
  ghost: 'text-text hover:bg-surface-2',
  danger: 'border border-bad/50 text-bad hover:bg-bad-bg',
  'danger-solid': 'bg-bad text-bg hover:opacity-90',
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  icon?: ReactNode;
};

export function Button({
  variant = 'secondary',
  icon,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-control items-center justify-center gap-2 rounded-control text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        children ? 'px-4' : 'w-control', // icon-only buttons are square, not padded text buttons
        VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </button>
  );
}
