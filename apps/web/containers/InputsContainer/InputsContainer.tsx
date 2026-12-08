'use client';

import { useMemo } from 'react';
import { Card } from '@/components/Card/Card';
import { DateField } from '@/components/DateField/DateField';
import { SettingsPanel } from '@/components/SettingsPanel/SettingsPanel';
import { Button } from '@/components/Button/Button';
import { Toggle } from '@/components/Toggle/Toggle';
import { TripList } from '@/components/TripList/TripList';
import { PasteTripsContainer } from '@/containers/PasteTripsContainer/PasteTripsContainer';
import { MAX_TRIPS } from '@/lib/state';
import { tripIssues, tripLength } from '@/lib/trips';
import type { PlannerApi } from '@/containers/PlannerContainer/usePlannerState';

export type InputsContainerProps = { planner: PlannerApi };

/** Wires planner state into the input components and derives their validation. */
export function InputsContainer({ planner }: InputsContainerProps) {
  const { state, actions, remember, setRemember } = planner;

  const lengths = useMemo(
    () => Object.fromEntries(state.trips.map((t) => [t.id, tripLength(t)])),
    [state.trips],
  );
  const issues = useMemo(() => tripIssues(state.trips), [state.trips]);

  return (
    <>
      <Card title="Your residence">
        <DateField
          label="Residence visa start date"
          value={state.residenceStart}
          onChange={actions.setResidenceStart}
        />
      </Card>
      <Card title="Trips outside New Zealand">
        <TripList
          trips={state.trips}
          lengths={lengths}
          issues={issues}
          onChangeTrip={actions.updateTrip}
          onDeleteTrip={actions.deleteTrip}
          onAddTrip={actions.addTrip}
          disableAdd={state.trips.length >= MAX_TRIPS}
        />
      </Card>
      <SettingsPanel settings={state.settings} onChange={actions.updateSettings} />
      <Card>
        <div className="flex flex-col gap-3">
          <Button onClick={actions.loadExample}>Load example</Button>
          <PasteTripsContainer onImport={actions.addTrips} />
          <Toggle
            label="Remember on this device"
            hint="Saves your dates in this browser only. Off by default."
            checked={remember}
            onChange={setRemember}
          />
        </div>
      </Card>
    </>
  );
}
