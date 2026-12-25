import Link from 'next/link';
import { BRAND_TAGLINE } from '@/lib/brand';
import { BrandMark, BrandName } from '@/components/BrandMark/BrandMark';
import { SiteNav } from '@/components/SiteNav/SiteNav';

export type ApplicationHeaderProps = {
  /** Info pages own the h1, so the brand there is a plain link home. */
  variant?: 'planner' | 'page';
  /** Path of the page being shown, for the nav's current marker. */
  current?: string;
};

/** Brand, title and site links. Contextual actions live with the results. */
export function ApplicationHeader({ variant = 'planner', current }: ApplicationHeaderProps) {
  const isPlanner = variant === 'planner';
  return (
    <header className="kcp-drop border-b border-border print:hidden">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-4 gap-y-2 px-4 py-5 sm:px-6">
        <div className="flex min-w-0 flex-1 basis-72 items-center gap-4">
          <BrandMark />
          <div className="min-w-0">
            {isPlanner ? (
              // The tagline is part of the h1 so the page heading says what the planner is for.
              <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                <BrandName hideVersion />{' '}
                <span className="block text-sm font-normal tracking-normal text-muted">
                  {BRAND_TAGLINE}
                </span>
              </h1>
            ) : (
              <>
                <p className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                  <Link href="/" data-carry-plan className="hover:text-accent">
                    <BrandName hideVersion />
                  </Link>
                </p>
                <p className="font-display text-sm text-muted">{BRAND_TAGLINE}</p>
              </>
            )}
          </div>
        </div>
        <SiteNav label="Site" current={current} className="hidden sm:block" />
      </div>
    </header>
  );
}
