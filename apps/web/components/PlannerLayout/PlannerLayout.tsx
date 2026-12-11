import type { ReactNode } from 'react';

export type PlannerLayoutProps = {
  inputs: ReactNode;
  results: ReactNode;
  /** Right-hand slot in the header, e.g. a reset button. */
  actions?: ReactNode;
};

/** Stacked on phones; inputs left and results right from tablet width. */
export function PlannerLayout({ inputs, results, actions }: PlannerLayoutProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex print:hidden items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <img src="/logo-mark.svg" alt="" width={40} height={40} className="mt-0.5 shrink-0" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Kiwi Citizen Planner</h1>
            <p className="text-sm text-muted">
              NZ citizenship by grant: check your presence days and find the best date to apply.
            </p>
          </div>
        </div>
        {actions}
      </header>
      <div className="grid gap-6 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] print:block">
        <div className="flex flex-col gap-4 print:hidden" data-testid="inputs-column">
          {inputs}
        </div>
        <div className="flex min-w-0 flex-col gap-4" data-testid="results-column">
          {results}
        </div>
      </div>
    </main>
  );
}
