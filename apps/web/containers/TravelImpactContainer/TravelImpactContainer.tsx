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
  // Partly typed dates have no ISO value yet but still count as something to clear, and need
  // their text boxes reset (a new key remounts them) when Clear is pressed.
  const [typed, setTyped] = useState({ left: false, returned: false });
  const [resetKey, setResetKey] = useState(0);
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
            key={`left-${resetKey}`}
            label="Hypothetical departure date"
            value={draft.left}
            onChange={(left) => setDraft((d) => ({ ...d, left }))}
            onHasTextChange={(left) => setTyped((t) => ({ ...t, left }))}
          />
        }
        returnField={
          <DateFieldContainer
            key={`returned-${resetKey}`}
            label="Hypothetical return date"
            value={draft.returned}
            onChange={(returned) => setDraft((d) => ({ ...d, returned }))}
            onHasTextChange={(returned) => setTyped((t) => ({ ...t, returned }))}
          />
        }
        empty={!draft.left && !draft.returned && !typed.left && !typed.returned}
        onReset={() => {
          setDraft({ left: '', returned: '' });
          setTyped({ left: false, returned: false });
          setResetKey((k) => k + 1);
        }}
        problem={problem}
        impact={impact}
      />
    </Card>
  );
}
