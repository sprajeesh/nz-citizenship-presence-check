import type { MouseEvent } from 'react';
import { cn } from '@/lib/cn';

export type SkipLinkProps = {
  /** Id of the element to jump to. */
  target?: string;
  /** Handle the jump in script instead of changing the URL hash (the hash holds the plan). */
  onActivate?: () => void;
  className?: string;
};

/** "Skip to content": hidden until focused, then the first thing a keyboard user can take. */
export function SkipLink({ target = 'main', onActivate, className }: SkipLinkProps) {
  const onClick = onActivate
    ? (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        onActivate();
      }
    : undefined;
  return (
    <a
      href={`#${target}`}
      data-scroll-to={onActivate ? undefined : target}
      onClick={onClick}
      className={cn(
        'sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-contrast',
        className,
      )}
    >
      Skip to content
    </a>
  );
}
