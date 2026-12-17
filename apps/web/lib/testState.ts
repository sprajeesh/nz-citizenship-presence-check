import { EXAMPLE_RESIDENCE_START, EXAMPLE_TRIPS } from '@kcp/domain/testing';
import { DEFAULT_SETTINGS, type PlannerState } from './state';
import { writeHash } from './storage';

/** Test-only fixture plan: three past trips plus one planned trip. Not used by the app. */
export const exampleState = (): PlannerState => ({
  residenceStart: EXAMPLE_RESIDENCE_START,
  trips: [
    ...EXAMPLE_TRIPS.map((t) => ({ ...t, planned: false })),
    { id: 'planned', left: '2026-11-25', returned: '2027-03-25', planned: true },
  ],
  settings: { ...DEFAULT_SETTINGS },
});

/** Put the fixture plan in the URL hash so the next render of the planner starts with it. */
export const seedPlan = () => writeHash(exampleState());
