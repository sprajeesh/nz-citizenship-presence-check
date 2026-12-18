import type { ReactNode } from 'react';
import { SkipLink } from '@/components/SkipLink/SkipLink';
import { ApplicationHeader } from '@/components/ApplicationHeader/ApplicationHeader';

export type PlannerLayoutProps = {
  inputs: ReactNode;
  results: ReactNode;
  /** Moves focus to the main content. Kept out of the URL because the hash holds the plan. */
  onSkipToContent: () => void;
};

/** Stacked on phones and tablets; inputs left and results right from desktop width. */
export function PlannerLayout({ inputs, results, onSkipToContent }: PlannerLayoutProps) {
  return (
    <>
      <SkipLink onActivate={onSkipToContent} className="print:hidden" />
      <ApplicationHeader />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-page focus:outline-none px-4 py-6 sm:px-6 sm:py-8"
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start print:block">
          <div
            className="kcp-stagger flex flex-col gap-6 [--kcp-base:300ms] print:hidden"
            data-testid="inputs-column"
          >
            {inputs}
          </div>
          <div
            className="kcp-stagger flex min-w-0 flex-col gap-6 [--kcp-base:300ms]"
            data-testid="results-column"
          >
            {results}
          </div>
        </div>
      </main>
    </>
  );
}
