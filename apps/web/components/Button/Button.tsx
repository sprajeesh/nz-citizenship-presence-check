import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant =
  'primary' | 'secondary' | 'ghost' | 'subtle' | 'segment' | 'danger' | 'danger-solid';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-contrast hover:bg-accent-hover',
  secondary:
    'border border-border-strong bg-surface-2 text-text hover:border-muted hover:bg-border',
  ghost: 'text-text hover:bg-surface-2',
  /** Quiet icon actions that sit inside another control. */
  subtle: 'text-muted hover:bg-surface-2 hover:text-text',
  /** Unselected choice on a `bg-surface-2` track. */
  segment: 'text-text hover:bg-border',
  danger: 'border border-bad/50 text-bad hover:bg-bad-bg',
  'danger-solid': 'bg-bad text-bg hover:opacity-90',
};

const BASE =
  'inline-flex min-h-control items-center justify-center gap-2 rounded-control text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50';

/** The button look, shared by `Button` and `LinkButton`. Icon-only buttons are square. */
export const buttonClasses = (variant: ButtonVariant, iconOnly: boolean) =>
  cn(BASE, iconOnly ? 'w-control' : 'px-4', VARIANTS[variant]);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  icon?: ReactNode;
  /** Tooltip saying what pressing it does. Required so that no button is left without one. */
  title: string;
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
    <button type={type} className={cn(buttonClasses(variant, !children), className)} {...rest}>
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </button>
  );
}
