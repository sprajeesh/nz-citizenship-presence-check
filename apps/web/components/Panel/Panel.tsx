import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type PanelProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'p' | 'section';
};

/** Quiet inset box for grouped details inside a `Card` or `Dialog`. */
export function Panel({ as: Tag = 'div', className, ...rest }: PanelProps) {
  return <Tag className={cn('rounded-control bg-surface-2 p-3', className)} {...rest} />;
}
