'use client';

import type { Input } from '@kcp/domain';
import { useMemo, useState } from 'react';
import { PresenceCalendar } from '@/components/PresenceCalendar/PresenceCalendar';
import {
  buildPresenceMonth,
  calendarRange,
  clampMonth,
  describeTrip,
  monthKey,
  shiftMonth,
} from '@/lib/presenceCalendar';

export type PresenceCalendarContainerProps = {
  input: Input;
  today: string;
  /** Earliest potential application date, if any. */
  applicationDate: string | null;
};

/** Owns which month and trip are shown; the day statuses come from the engine via the lib. */
export function PresenceCalendarContainer({
  input,
  today,
  applicationDate,
}: PresenceCalendarContainerProps) {
  const focus = applicationDate ?? today;
  const range = useMemo(() => calendarRange(input, focus, today), [input, focus, today]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [tripId, setTripId] = useState<string | null>(null);
  const key = clampMonth(chosen ?? monthKey(today), range);
  const month = useMemo(
    () => buildPresenceMonth(input, key, { application: applicationDate, today }),
    [input, key, applicationDate, today],
  );
  const activeTrip = tripId && input.trips.some((t) => t.id === tripId) ? tripId : null;

  return (
    <PresenceCalendar
      month={month}
      canPrev={key > range.first}
      canNext={key < range.last}
      onMove={(delta) => setChosen(clampMonth(shiftMonth(key, delta), range))}
      selectedTripId={activeTrip}
      onSelectTrip={setTripId}
      trip={activeTrip ? describeTrip(input, activeTrip) : null}
      applicationDate={applicationDate}
    />
  );
}
