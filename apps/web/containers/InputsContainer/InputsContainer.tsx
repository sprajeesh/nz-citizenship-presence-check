'use client';

import { CalendarDays, Database, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { Callout } from '@/components/Callout/Callout';
import { Card } from '@/components/Card/Card';
import { hasSummary } from '@/lib/analysis';
import { STORAGE_MESSAGES } from '@/lib/storageMessages';
import { BackupContainer } from '@/containers/BackupContainer/BackupContainer';
import { DateFieldContainer } from '@/containers/DateFieldContainer/DateFieldContainer';
import { SettingsPanel } from '@/components/SettingsPanel/SettingsPanel';
import { Toggle } from '@/components/Toggle/Toggle';
import { TripsContainer } from '@/containers/TripsContainer/TripsContainer';
import type { PlannerApi } from '@/containers/PlannerContainer/usePlannerState';

export type InputsContainerProps = { planner: PlannerApi };

/** Wires planner state into the input components and derives their validation. */
export function InputsContainer({ planner }: InputsContainerProps) {
  const { state, actions, remember, setRemember, problem } = planner;
  // With no results summary there is no Reset there, so offer it here if there is anything to clear.
  const clearHere =
    !hasSummary(state) && (state.trips.length > 0 || state.residenceStart !== '' || remember);
  const notice = problem ? STORAGE_MESSAGES[problem] : null;

  return (
    <>
      <Card
        title="Residence information"
        description="Days in New Zealand are counted from the date your residence visa started."
        icon={<CalendarDays size={18} />}
      >
        <DateFieldContainer
          label="Residence visa start date"
          value={state.residenceStart}
          onChange={actions.setResidenceStart}
          revertOnInvalid
        />
        {state.residenceStart ? null : (
          <p className="mt-3 text-sm text-muted">
            Enter this date to see your results. You can load an example below to look around first.
          </p>
        )}
      </Card>
      <TripsContainer planner={planner} />
      <SettingsPanel settings={state.settings} onChange={actions.updateSettings} />
      <Card
        title="Your data"
        description="Your dates are never sent to a server. They stay in this page, its link and, only if you choose, this browser."
        icon={<Database size={18} />}
      >
        <div className="flex flex-col gap-4">
          {notice ? (
            <div className="flex flex-col items-start gap-2">
              <Callout tone={notice.tone} alert>
                {notice.text}
              </Callout>
              <Button variant="ghost" onClick={actions.dismissProblem}>
                Dismiss
              </Button>
            </div>
          ) : null}
          <Toggle
            label="Remember on this device"
            hint="Saves your dates in this browser only. Off by default."
            checked={remember}
            onChange={setRemember}
          />
          <BackupContainer planner={planner} />
          <Button icon={<Sparkles size={16} />} onClick={actions.requestExample}>
            Load example
          </Button>
          {clearHere ? (
            <Button variant="danger" icon={<Trash2 size={16} />} onClick={actions.requestReset}>
              Reset and clear data
            </Button>
          ) : null}
        </div>
      </Card>
    </>
  );
}
