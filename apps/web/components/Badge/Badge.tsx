import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'neutral' | 'ok' | 'warn' | 'bad';

export const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: 'bg-surface-2 text-muted',
  ok: 'bg-ok-bg text-ok',
  warn: 'bg-warn-bg text-warn',
  bad: 'bg-bad-bg text-bad',
};

const SIZES = {
  sm: 'shrink-0 whitespace-nowrap px-2.5 py-0.5 text-xs font-medium',
  /** Status pills carry a longer label, so they may wrap on narrow screens. */
  md: 'gap-1.5 px-3 py-1 text-sm font-semibold',
} as const;

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
  size?: keyof typeof SIZES;
  /** Decorative icon before the text, so colour is not the only signal. */
  icon?: ReactNode;
  children: ReactNode;
};

export function Badge({
  tone = 'neutral',
  size = 'sm',
  icon,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full',
        SIZES[size],
        BADGE_TONES[tone],
        className,
      )}
      {...rest}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </span>
  );
}
