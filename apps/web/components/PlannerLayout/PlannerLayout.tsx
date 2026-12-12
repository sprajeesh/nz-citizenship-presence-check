import type { ReactNode } from 'react';
import { ApplicationHeader } from '@/components/ApplicationHeader/ApplicationHeader';

export type PlannerLayoutProps = {
  inputs: ReactNode;
  results: ReactNode;
};

/** Stacked on phones and tablets; inputs left and results right from desktop width. */
export function PlannerLayout({ inputs, results }: PlannerLayoutProps) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-contrast print:hidden"
      >
        Skip to content
      </a>
      <ApplicationHeader />
      <main id="main" className="mx-auto max-w-[72rem] px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start print:block">
          <div className="flex flex-col gap-6 print:hidden" data-testid="inputs-column">
            {inputs}
          </div>
          <div className="flex min-w-0 flex-col gap-6" data-testid="results-column">
            {results}
          </div>
        </div>
      </main>
    </>
  );
}
