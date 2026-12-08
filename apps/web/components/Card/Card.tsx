import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type CardProps = HTMLAttributes<HTMLElement> & { title?: string; children: ReactNode };

export function Card({ title, className, children, ...rest }: CardProps) {
  return (
    <section
      className={cn('rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5', className)}
      {...rest}
    >
      {title ? <h2 className="mb-3 text-base font-semibold">{title}</h2> : null}
      {children}
    </section>
  );
}
