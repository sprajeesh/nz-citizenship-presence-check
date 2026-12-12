import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type CardProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title?: string;
  /** Short helper text under the title. */
  description?: string;
  /** Decorative icon shown beside the title. */
  icon?: ReactNode;
  /** Right-hand slot in the heading row, e.g. a count badge. */
  actions?: ReactNode;
  children: ReactNode;
};

/** A titled surface: the single container used for each area of the page. */
export function Card({
  title,
  description,
  icon,
  actions,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <section
      className={cn('rounded-card border border-border bg-surface p-5 sm:p-6', className)}
      {...rest}
    >
      {title ? (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            {icon ? (
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-surface-2 text-accent"
              >
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <h2 className="text-lg font-semibold leading-7">{title}</h2>
              {description ? <p className="text-sm text-muted">{description}</p> : null}
            </div>
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}
