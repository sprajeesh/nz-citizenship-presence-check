'use client';

import { useState } from 'react';
import { PlannerLayout } from '@/components/PlannerLayout/PlannerLayout';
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
    <PlannerLayout
      onSkipToContent={() => document.getElementById('main')?.focus()}
      inputs={<InputsContainer planner={planner} />}
      results={<ResultsContainer planner={planner} today={now} />}
    />
  );
}
