import { MAX_TRIPS, type Trip } from '@kcp/domain';
import { EXAMPLE_RESIDENCE_START, EXAMPLE_TRIPS } from '@kcp/domain/testing';
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';

/** A trip row as edited: dates may be empty while the user is typing. */
export type TripDraft = { id: string; left: string; returned: string; planned: boolean };

export type Settings = {
  strictCounting: boolean;
  /** Days of safety margin required before a date counts as "safe" (0 to 14). */
  buffer: number;
  months: 12 | 24 | 36;
};

export type PlannerState = {
  residenceStart: string;
  trips: TripDraft[];
  settings: Settings;
};

export { MAX_TRIPS };
export const MONTH_OPTIONS = [12, 24, 36] as const;
export const DEFAULT_SETTINGS: Settings = { strictCounting: false, buffer: 0, months: 24 };

export const emptyState = (): PlannerState => ({
  residenceStart: '',
  trips: [],
  settings: { ...DEFAULT_SETTINGS },
});

/** The documented example: three past trips plus one planned trip. */
export const exampleState = (): PlannerState => ({
  residenceStart: EXAMPLE_RESIDENCE_START,
  trips: [
    ...EXAMPLE_TRIPS.map((t) => ({ ...t, planned: false })),
    { id: 'planned', left: '2026-11-25', returned: '2027-03-25', planned: true },
  ],
  settings: { ...DEFAULT_SETTINGS },
});

export function createTripId(): string {
  return `t${Math.random().toString(36).slice(2, 10)}`;
}

export const newTrip = (): TripDraft => ({
  id: createTripId(),
  left: '',
  returned: '',
  planned: false,
});

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const isIsoOrEmpty = (v: unknown): v is string =>
  typeof v === 'string' && (v === '' || ISO.test(v));

/** Trips that are complete and in order, ready for `@kcp/domain`. */
export function validTrips(trips: TripDraft[]): Trip[] {
  return trips
    .filter((t) => ISO.test(t.left) && ISO.test(t.returned) && t.returned >= t.left)
    .map(({ id, left, returned, planned }) => ({ id, left, returned, planned }));
}

export function encodeState(state: PlannerState): string {
  return compressToEncodedURIComponent(JSON.stringify(state));
}

/** Validate untrusted data (URL hash, saved copy) into a `PlannerState`; null if malformed. */
export function parseState(raw: unknown): PlannerState | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const s = (r.settings ?? {}) as Record<string, unknown>;
  if (!isIsoOrEmpty(r.residenceStart) || !Array.isArray(r.trips) || r.trips.length > MAX_TRIPS) {
    return null;
  }
  const trips: TripDraft[] = [];
  for (const t of r.trips as Array<Record<string, unknown>>) {
    if (typeof t?.id !== 'string' || !isIsoOrEmpty(t.left) || !isIsoOrEmpty(t.returned)) {
      return null;
    }
    trips.push({ id: t.id, left: t.left, returned: t.returned, planned: t.planned === true });
  }
  const months = MONTH_OPTIONS.find((m) => m === s.months) ?? DEFAULT_SETTINGS.months;
  const buffer =
    typeof s.buffer === 'number' && s.buffer >= 0 && s.buffer <= 14
      ? Math.round(s.buffer)
      : DEFAULT_SETTINGS.buffer;
  return {
    residenceStart: r.residenceStart,
    trips,
    settings: { strictCounting: s.strictCounting === true, buffer, months },
  };
}

/** Decode and validate a shared state string. Returns null for anything malformed. */
export function decodeState(encoded: string): PlannerState | null {
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    return json ? parseState(JSON.parse(json)) : null;
  } catch {
    return null;
  }
}
