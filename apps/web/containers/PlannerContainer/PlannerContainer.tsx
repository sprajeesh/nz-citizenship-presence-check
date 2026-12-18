'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { PlannerLayout } from '@/components/PlannerLayout/PlannerLayout';
import { ConfirmationsContainer } from '@/containers/ConfirmationsContainer/ConfirmationsContainer';
import { ErrorPanel } from '@/components/ErrorPanel/ErrorPanel';
import { Button } from '@/components/Button/Button';
import { ErrorBoundaryContainer } from '@/containers/ErrorBoundaryContainer/ErrorBoundaryContainer';
import { InputsContainer } from '@/containers/InputsContainer/InputsContainer';
import { ResultsContainer } from '@/containers/ResultsContainer/ResultsContainer';
import { analyze } from '@/lib/analysis';
import { todayIso } from '@/lib/today';
import { usePlannerState } from './usePlannerState';

export type PlannerContainerProps = {
  /** Override "today" (ISO date) for tests. */
  today?: string;
  /**
   * Explainer card. Shown under the empty Results card before there are results, and below the
   * whole planner once results are showing.
   */
  about?: ReactNode;
};

/** Top-level container: owns planner state and passes it to the input and results containers. */
export function PlannerContainer({ today, about }: PlannerContainerProps) {
  const planner = usePlannerState();
  const [now] = useState(() => today ?? todayIso());
  // Outside the error boundary, so a failing calculation counts as "no results" here and the
  // boundary inside the results column reports it.
  const hasResults = useMemo(() => {
    try {
      return analyze(planner.state, now) !== null;
    } catch {
      return false;
    }
  }, [planner.state, now]);
  const aboutSection = about ? (
    <section
      aria-labelledby="how-rule-works"
      className={
        hasResults
          ? // --i:6 puts this after the capped 5-step column cascade (delay = base + 6 x 320ms).
            'kcp-rise mx-auto max-w-page px-4 pb-10 [--i:6] [--kcp-base:300ms] sm:px-6'
          : 'kcp-rise [--i:1] [--kcp-base:300ms]'
      }
    >
      {about}
    </section>
  ) : null;

  return (
    <>
      <ConfirmationsContainer planner={planner} />
      <PlannerLayout
        onSkipToContent={() => document.getElementById('main')?.focus()}
        inputs={<InputsContainer planner={planner} />}
        results={
          <ErrorBoundaryContainer
            resetKey={planner.state}
            fallback={(retry) => (
              <ErrorPanel
                title="The results could not be shown"
                actions={
                  <>
                    <Button variant="primary" onClick={retry}>
                      Try again
                    </Button>
                    <Button variant="danger" onClick={planner.actions.requestReset}>
                      Reset and clear data
                    </Button>
                  </>
                }
              >
                Something went wrong while working out your results. Your dates are still in the
                form on this page and nothing was sent anywhere. Check them, then try again. If it
                keeps happening, download a backup, reset, and tell us on the Contact page.
              </ErrorPanel>
            )}
          >
            <>
              <ResultsContainer planner={planner} today={now} />
              {hasResults ? null : aboutSection}
            </>
          </ErrorBoundaryContainer>
        }
      />
      {hasResults ? aboutSection : null}
    </>
  );
}
