import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type TextLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
  /** Opens in a new tab with an icon and a screen-reader note. Use for off-site links. */
  external?: boolean;
  /** Underlined inline link (default) or a quieter link without the underline. */
  variant?: 'inline' | 'plain';
  children: ReactNode;
};

const VARIANTS = {
  inline: 'font-medium text-accent underline underline-offset-4 hover:text-accent-hover',
  plain: 'font-medium text-accent hover:text-accent-hover',
} as const;

/** The one link style: internal links use `next/link`, external ones open safely in a new tab. */
export function TextLink({
  href,
  external,
  variant = 'inline',
  className,
  children,
  ...rest
}: TextLinkProps) {
  const classes = cn('transition-colors duration-150', VARIANTS[variant], className);
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(classes, 'inline-flex items-center gap-1.5')}
        {...rest}
      >
        {children}
        <ExternalLink size={14} aria-hidden="true" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}
