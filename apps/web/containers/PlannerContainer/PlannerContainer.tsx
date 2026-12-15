'use client';

import { useState } from 'react';
import { PlannerLayout } from '@/components/PlannerLayout/PlannerLayout';
import { ConfirmationsContainer } from '@/containers/ConfirmationsContainer/ConfirmationsContainer';
import { ErrorPanel } from '@/components/ErrorPanel/ErrorPanel';
import { Button } from '@/components/Button/Button';
import { ErrorBoundaryContainer } from '@/containers/ErrorBoundaryContainer/ErrorBoundaryContainer';
import { InputsContainer } from '@/containers/InputsContainer/InputsContainer';
import { ResultsContainer } from '@/containers/ResultsContainer/ResultsContainer';
import { todayIso } from '@/lib/today';
import { usePlannerState } from './usePlannerState';

export type PlannerContainerProps = {
  /** Override "today" (ISO date) for tests. */
  today?: string;
};

/** Top-level container: owns planner state and passes it to the input and results containers. */
export function PlannerContainer({ today }: PlannerContainerProps) {
  const planner = usePlannerState();
  const [now] = useState(() => today ?? todayIso());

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
            <ResultsContainer planner={planner} today={now} />
          </ErrorBoundaryContainer>
        }
      />
    </>
  );
}
