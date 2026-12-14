'use client';

import type { Input } from '@kcp/domain';
import { useMemo, useState } from 'react';
import { Card } from '@/components/Card/Card';
import { DateFieldContainer } from '@/containers/DateFieldContainer/DateFieldContainer';
import { TravelImpactSimulator } from '@/components/TravelImpactSimulator/TravelImpactSimulator';
import { runScenario, validateScenario, type ScenarioDraft } from '@/lib/scenario';

export type TravelImpactContainerProps = { input: Input; today: string };

/** Holds the hypothetical trip in local state only: never in the URL, storage or travel history. */
export function TravelImpactContainer({ input, today }: TravelImpactContainerProps) {
  const [draft, setDraft] = useState<ScenarioDraft>({ left: '', returned: '' });
  const problem = validateScenario(draft, today, input.trips.length);
  const impact = useMemo(
    () => (problem ? null : runScenario(input, today, draft)),
    [problem, input, today, draft],
  );
  return (
    <Card
      title="What if I travel again?"
      description="See how a possible future trip could change your results."
    >
      <TravelImpactSimulator
        departureField={
          <DateFieldContainer
            label="Hypothetical departure date"
            value={draft.left}
            onChange={(left) => setDraft((d) => ({ ...d, left }))}
          />
        }
        returnField={
          <DateFieldContainer
            label="Hypothetical return date"
            value={draft.returned}
            onChange={(returned) => setDraft((d) => ({ ...d, returned }))}
          />
        }
        empty={!draft.left && !draft.returned}
        onReset={() => setDraft({ left: '', returned: '' })}
        problem={problem}
        impact={impact}
      />
    </Card>
  );
}
