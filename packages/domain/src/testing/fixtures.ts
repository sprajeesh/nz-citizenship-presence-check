import type { Input, Trip } from '../model/types';

/** Section 4 fixtures: residence start 2019-04-05 plus three past trips. */
export const EXAMPLE_RESIDENCE_START = '2019-04-05';
export const EXAMPLE_TRIPS: Trip[] = [
  { id: 'a', left: '2022-03-12', returned: '2022-05-21' },
  { id: 'b', left: '2023-02-07', returned: '2023-08-14' },
  { id: 'c', left: '2025-08-16', returned: '2025-10-07' },
];

export function exampleInput(extra?: { left: string; returned: string; planned?: boolean }): Input {
  return {
    residenceStart: EXAMPLE_RESIDENCE_START,
    trips: extra ? [...EXAMPLE_TRIPS, { id: 'x', planned: true, ...extra }] : [...EXAMPLE_TRIPS],
  };
}
