import type { HTMLAttributes, ReactNode } from 'react';
import { IconTile } from '@/components/IconTile/IconTile';
import { cn } from '@/lib/cn';

export type CardTone = 'default' | 'ok' | 'warn' | 'bad' | 'strong';

const BORDERS: Record<CardTone, string> = {
  default: 'border-border',
  ok: 'border-ok',
  warn: 'border-warn',
  bad: 'border-bad',
  strong: 'border-border-strong',
};

const TINTS: Partial<Record<CardTone, string>> = {
  ok: 'bg-ok-bg',
  warn: 'bg-warn-bg',
  bad: 'bg-bad-bg',
};

export type CardProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title?: string;
  /** Id of the title heading, for `aria-labelledby`. */
  titleId?: string;
  /** Border colour: use for a result that should stand out. */
  tone?: CardTone;
  /** Also fill the card with the tone's background (ok, warn and bad only). */
  tinted?: boolean;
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
  titleId,
  tone = 'default',
  tinted,
  description,
  icon,
  actions,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <section
      className={cn(
        'rounded-card border p-5 sm:p-6',
        BORDERS[tone],
        (tinted && TINTS[tone]) || 'bg-surface',
        className,
      )}
      {...rest}
    >
      {title ? (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            {icon ? <IconTile>{icon}</IconTile> : null}
            <div className="min-w-0">
              <h2 id={titleId} className="text-title">
                {title}
              </h2>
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
