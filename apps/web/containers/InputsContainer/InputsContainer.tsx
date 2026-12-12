'use client';

import { CalendarDays, Database, Plane, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { DateField } from '@/components/DateField/DateField';
import { SettingsPanel } from '@/components/SettingsPanel/SettingsPanel';
import { Toggle } from '@/components/Toggle/Toggle';
import { TripList } from '@/components/TripList/TripList';
import { PasteTripsContainer } from '@/containers/PasteTripsContainer/PasteTripsContainer';
import { MAX_TRIPS } from '@/lib/state';
import { plural } from '@/lib/format';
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
      <Card
        title="Your residence"
        description="Days in New Zealand are counted from the date your residence visa started."
        icon={<CalendarDays size={18} />}
      >
        <DateField
          label="Residence visa start date"
          value={state.residenceStart}
          onChange={actions.setResidenceStart}
          hint="Type the date or use the calendar. The format follows your browser's language setting."
        />
      </Card>
      <Card
        title="Trips outside New Zealand"
        description="Every trip abroad since your residence began, plus any you are planning."
        icon={<Plane size={18} />}
        actions={
          state.trips.length > 0 ? <Badge>{plural(state.trips.length, 'trip')}</Badge> : undefined
        }
      >
        <TripList
          trips={state.trips}
          lengths={lengths}
          issues={issues}
          onChangeTrip={actions.updateTrip}
          onDeleteTrip={actions.deleteTrip}
          onAddTrip={actions.addTrip}
          disableAdd={state.trips.length >= MAX_TRIPS}
          extraActions={<PasteTripsContainer onImport={actions.addTrips} />}
        />
      </Card>
      <SettingsPanel settings={state.settings} onChange={actions.updateSettings} />
      <Card
        title="Your data"
        description="Dates stay in this browser and are never sent anywhere."
        icon={<Database size={18} />}
      >
        <div className="flex flex-col gap-4">
          <Toggle
            label="Remember on this device"
            hint="Saves your dates in this browser only. Off by default."
            checked={remember}
            onChange={setRemember}
          />
          <Button icon={<Sparkles size={16} />} onClick={actions.loadExample}>
            Load example
          </Button>
        </div>
      </Card>
    </>
  );
}
