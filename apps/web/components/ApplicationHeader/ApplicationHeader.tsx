import Link from 'next/link';
import { formatVersion } from '@/lib/version';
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
    <header className="border-b border-border print:hidden">
      <div className="mx-auto flex max-w-[72rem] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-5 sm:px-6">
        <div className="flex min-w-0 flex-1 basis-72 items-center gap-4">
          <img src="/logo-mark.svg" alt="" width={44} height={44} className="shrink-0" />
          <div className="min-w-0">
            {isPlanner ? (
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                Kiwi Citizen Planner
                <sub aria-hidden="true" className="ml-1 text-xs font-normal text-muted">
                  {formatVersion()}
                </sub>
              </h1>
            ) : (
              <p className="text-xl font-semibold tracking-tight sm:text-2xl">
                <Link href="/" data-carry-plan className="hover:text-accent">
                  Kiwi Citizen Planner
                </Link>
                <sub aria-hidden="true" className="ml-1 text-xs font-normal text-muted">
                  {formatVersion()}
                </sub>
              </p>
            )}
            <p className="text-sm text-muted">
              NZ citizenship by grant: check your presence days and find the best date to apply.
            </p>
          </div>
        </div>
        <SiteNav label="Site" current={current} />
      </div>
    </header>
  );
}
