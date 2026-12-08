'use client';

import { useMemo, useRef, useState } from 'react';
import { Card } from '@/components/Card/Card';
import { WhatIfPanel } from '@/components/WhatIfPanel/WhatIfPanel';
import { formatDate } from '@/lib/format';
import { shiftIso } from '@/lib/shift';
import type { PlannerApi } from '@/containers/PlannerContainer/usePlannerState';

export type WhatIfContainerProps = { planner: PlannerApi };

/**
 * Lets the user drag planned trips earlier or later. While dragging, dates are always computed from
 * where the trip started, so the slider never drifts; releasing keeps the new dates.
 */
export function WhatIfContainer({ planner }: WhatIfContainerProps) {
  const { state, actions } = planner;
  const [offsets, setOffsets] = useState<Record<string, number>>({});
  const bases = useRef<Record<string, { left: string; returned: string }>>({});

  const planned = useMemo(
    () =>
      state.trips
        .map((t, i) => ({ trip: t, position: i + 1 }))
        .filter(
          ({ trip }) => trip.planned && trip.left && trip.returned && trip.returned >= trip.left,
        ),
    [state.trips],
  );

  if (planned.length === 0) return null;

  function shift(id: string, offset: number) {
    const trip = state.trips.find((t) => t.id === id);
    if (!trip) return;
    const base = (bases.current[id] ??= { left: trip.left, returned: trip.returned });
    setOffsets((o) => ({ ...o, [id]: offset }));
    actions.updateTrip(id, {
      left: shiftIso(base.left, offset),
      returned: shiftIso(base.returned, offset),
    });
  }

  function end(id: string) {
    delete bases.current[id];
    setOffsets((o) => ({ ...o, [id]: 0 }));
  }

  return (
    <Card title="What if">
      <WhatIfPanel
        items={planned.map(({ trip, position }) => ({
          id: trip.id,
          label: `Trip ${position} (${formatDate(trip.left, 'dayMonth')} to ${formatDate(trip.returned)})`,
          offset: offsets[trip.id] ?? 0,
        }))}
        onShift={shift}
        onShiftEnd={end}
      />
    </Card>
  );
}
