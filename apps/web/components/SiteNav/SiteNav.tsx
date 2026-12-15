import Link from 'next/link';
import { cn } from '@/lib/cn';

export const SITE_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/contact', label: 'Contact us' },
] as const;

export type SiteNavProps = {
  /** Accessible name; header and footer each need a distinct landmark label. */
  label: string;
  /** Path of the page being shown, so its link is marked as current. */
  current?: string;
  className?: string;
};

/** The About, FAQ, Privacy and Contact us links, shared by the header and the footer. */
export function SiteNav({ label, current, className }: SiteNavProps) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center gap-1">
        {SITE_LINKS.map(({ href, label: text }) => (
          <li key={href}>
            <Link
              href={href}
              data-carry-plan
              aria-current={current === href ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-control items-center rounded-control px-3 text-sm font-medium text-muted hover:text-text',
                current === href && 'bg-surface-2 text-text',
              )}
            >
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
