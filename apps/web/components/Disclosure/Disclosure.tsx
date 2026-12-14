import { ChevronDown } from 'lucide-react';
import type { DetailsHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type DisclosureVariant = 'card' | 'quiet' | 'nested' | 'link';

type Styles = { root: string; summary: string; body: string };

const STYLES: Record<DisclosureVariant, Styles> = {
  card: {
    root: 'rounded-card border border-border bg-surface open:border-border-strong',
    summary: 'rounded-card px-5 py-3 font-medium sm:px-6',
    body: 'px-5 pb-5 sm:px-6',
  },
  quiet: {
    root: 'rounded-card border border-border bg-transparent',
    summary: 'rounded-card px-5 py-2 text-sm font-semibold hover:bg-surface/60 sm:px-6',
    body: 'border-t border-border px-5 py-5 sm:px-6',
  },
  nested: {
    root: 'rounded-control bg-surface-2',
    summary: 'rounded-control px-3 py-2 text-sm font-medium',
    body: 'px-3 pb-3',
  },
  link: {
    root: '',
    summary: 'inline-flex text-sm font-medium text-accent underline-offset-4 hover:underline',
    body: '',
  },
};

export type DisclosureProps = Omit<DetailsHTMLAttributes<HTMLDetailsElement>, 'title'> & {
  /** Always-visible heading text. */
  summary: ReactNode;
  /** Quieter second line under the summary. */
  description?: string;
  /** Decorative icon before the summary. */
  icon?: ReactNode;
  /** Use the larger title size for the summary. */
  large?: boolean;
  variant?: DisclosureVariant;
  children: ReactNode;
};

/** Expand/collapse section on native `<details>`, with one chevron and one set of paddings. */
export function Disclosure({
  summary,
  description,
  icon,
  large,
  variant = 'card',
  className,
  children,
  ...rest
}: DisclosureProps) {
  const s = STYLES[variant];
  return (
    <details
      className={cn(
        // Rotate only this disclosure's own chevron: a nested one must not follow an open parent.
        '[&[open]>summary>[data-chevron]]:rotate-180',
        s.root,
        className,
      )}
      {...rest}
    >
      <summary
        className={cn(
          'flex min-h-control cursor-pointer list-none items-center gap-3 transition-colors duration-150 [&::-webkit-details-marker]:hidden',
          s.summary,
          large && 'text-title',
        )}
      >
        {icon ? (
          <span aria-hidden="true" className="text-muted">
            {icon}
          </span>
        ) : null}
        <span className="flex-1">
          {summary}
          {description ? (
            <span className="block text-sm font-normal text-muted">{description}</span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          data-chevron
          className="shrink-0 text-muted transition-transform duration-150"
        >
          <ChevronDown size={variant === 'link' || variant === 'nested' ? 16 : 18} />
        </span>
      </summary>
      <div className={s.body}>{children}</div>
    </details>
  );
}
