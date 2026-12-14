import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type IconTileProps = { tone?: 'accent' | 'bad'; children: ReactNode };

const TONES = { accent: 'bg-surface-2 text-accent', bad: 'bg-bad-bg text-bad' } as const;

/** Decorative square icon holder beside a card or dialog title. */
export function IconTile({ tone = 'accent', children }: IconTileProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-control',
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}
