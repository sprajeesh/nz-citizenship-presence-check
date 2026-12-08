'use client';

import { Printer, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/Button/Button';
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
      actions={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" icon={<Printer size={16} />} onClick={() => window.print()}>
            Print summary
          </Button>
          <Button variant="ghost" icon={<Trash2 size={16} />} onClick={planner.actions.reset}>
            Reset and clear data
          </Button>
        </div>
      }
      inputs={<InputsContainer planner={planner} />}
      results={<ResultsContainer planner={planner} today={now} />}
    />
  );
}
