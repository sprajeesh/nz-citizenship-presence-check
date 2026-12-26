import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { buttonClasses, type ButtonVariant } from '@/components/Button/Button';
import { cn } from '@/lib/cn';

export type LinkButtonProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
  /** Tooltip saying where the link leads. */
  title: string;
  variant?: ButtonVariant;
  icon?: ReactNode;
  /** Opens in a new tab, with a screen-reader note. */
  external?: boolean;
  children: ReactNode;
};

/** A link that looks like a `Button`: use for navigation that should read as an action. */
export function LinkButton({
  href,
  variant = 'secondary',
  icon,
  external,
  className,
  children,
  ...rest
}: LinkButtonProps) {
  const classes = cn(buttonClasses(variant, false), className);
  const body = (
    <>
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...rest}>
        {body}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {body}
    </Link>
  );
}
