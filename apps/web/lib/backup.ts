import { MAX_DATE, MAX_TRIPS, MIN_DATE, toDayNumber } from '@kcp/domain';
import { MONTH_OPTIONS, createTripId, type PlannerState, type TripDraft } from './state';
import { describeTrip, findConflict, tripIssues } from './trips';

/** Identifies a file as ours. Also lets a restore say "this is not a backup" instead of guessing. */
export const BACKUP_APP = 'kiwi-citizen-planner';
export const BACKUP_VERSION = 1;
/** Backups are a few KB. Anything near this size is not one, and is not worth parsing. */
export const MAX_BACKUP_BYTES = 256 * 1024;
const MAX_SHOWN_ERRORS = 8;

export type Backup = {
  app: typeof BACKUP_APP;
  kind: 'backup';
  version: number;
  exportedAt: string;
  residenceStart: string;
  trips: Array<{ left: string; returned: string; planned: boolean }>;
  settings: PlannerState['settings'];
};

export type ExportResult = { ok: true; json: string } | { ok: false; message: string };

/**
 * The backup for a plan. Only what is needed to restore it: no ids and no UI state. Refuses while
 * any trip has a problem, so a backup is always one that restores cleanly. Blank rows are skipped.
 */
export function buildBackup(state: PlannerState, now: Date): ExportResult {
  const problems = Object.keys(tripIssues(state.trips)).length;
  if (problems > 0) {
    return {
      ok: false,
      message: `${problems === 1 ? '1 trip has a problem' : `${problems} trips have problems`}. Fix ${problems === 1 ? 'it' : 'them'} in your trip list, then download the backup.`,
    };
  }
  const backup: Backup = {
    app: BACKUP_APP,
    kind: 'backup',
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    residenceStart: state.residenceStart,
    trips: state.trips
      .filter((t) => t.left && t.returned)
      .map((t) => ({ left: t.left, returned: t.returned, planned: t.planned })),
    settings: { ...state.settings },
  };
  const json = `${JSON.stringify(backup, null, 2)}\n`;
  // A backup must restore. Check it with the restore rules, e.g. a residence date before 1900.
  const check = parseBackup(json);
  if (!check.ok) {
    return {
      ok: false,
      message: `Your plan cannot be backed up yet: ${check.errors.join(' ')} Fix it, then download the backup.`,
    };
  }
  return { ok: true, json };
}

/** `kiwi-citizen-planner-backup-2026-12-15.json`. Holds only the date: no personal details. */
export const backupFilename = (todayIso: string) => `${BACKUP_APP}-backup-${todayIso}.json`;

export type ParsedBackup = {
  state: PlannerState;
  /** Planned trips among the restored ones. */
  planned: number;
  /** The day the backup was made (`YYYY-MM-DD`), or null if the file's timestamp is unusable. */
  exportedAt: string | null;
};

export type ParseResult = { ok: true; backup: ParsedBackup } | { ok: false; errors: string[] };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function dateProblem(value: unknown): string | null {
  if (typeof value !== 'string' || !ISO.test(value)) return 'is not a date written YYYY-MM-DD';
  try {
    toDayNumber(value);
  } catch {
    return 'is not a real calendar date';
  }
  return value < MIN_DATE || value > MAX_DATE ? `is outside ${MIN_DATE} to ${MAX_DATE}` : null;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const unknownKeys = (obj: Record<string, unknown>, allowed: string[]) =>
  Object.keys(obj).filter((k) => !allowed.includes(k));

/**
 * Validate backup text and turn it into planner state. Strict on purpose: any problem rejects the
 * whole file, so a restore is all or nothing. Trips get the same checks as ones added by hand:
 * real dates, return not before departure, and no duplicates or overlaps. Error text never quotes
 * file content beyond validated dates.
 */
export function parseBackup(text: string): ParseResult {
  if (text.length > MAX_BACKUP_BYTES) {
    return { ok: false, errors: ['This file is too large to be a Kiwi Citizen Planner backup.'] };
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['This file is not valid JSON, so it cannot be a backup.'] };
  }
  if (!isRecord(raw) || raw.app !== BACKUP_APP || raw.kind !== 'backup') {
    return { ok: false, errors: ['This is not a Kiwi Citizen Planner backup file.'] };
  }
  if (typeof raw.version !== 'number' || !Number.isInteger(raw.version) || raw.version < 1) {
    return { ok: false, errors: ['This backup has no valid version number.'] };
  }
  if (raw.version > BACKUP_VERSION) {
    return {
      ok: false,
      errors: [
        `This backup was made by a newer version of the planner (backup format ${raw.version}; this version reads format ${BACKUP_VERSION}). Open the latest version of the planner to restore it.`,
      ],
    };
  }

  const errors: string[] = [];
  const extra = unknownKeys(raw, [
    'app',
    'kind',
    'version',
    'exportedAt',
    'residenceStart',
    'trips',
    'settings',
  ]);
  if (extra.length) errors.push('The backup contains fields this version does not recognise.');

  let residenceStart = '';
  if (raw.residenceStart !== '') {
    const p = dateProblem(raw.residenceStart);
    if (p) errors.push(`The residence start date ${p}.`);
    else residenceStart = raw.residenceStart as string;
  }

  const settings = raw.settings;
  let valid: PlannerState['settings'] | null = null;
  if (!isRecord(settings)) {
    errors.push('The settings are missing.');
  } else {
    const { strictCounting, buffer, months } = settings;
    const bufferOk = typeof buffer === 'number' && Number.isInteger(buffer) && buffer >= 0;
    if (
      typeof strictCounting !== 'boolean' ||
      !bufferOk ||
      buffer > 14 ||
      !MONTH_OPTIONS.some((m) => m === months) ||
      unknownKeys(settings, ['strictCounting', 'buffer', 'months']).length
    ) {
      errors.push(
        'The settings are not valid (counting mode, buffer of 0 to 14 days, and a 12, 24 or 36 month window are expected).',
      );
    } else {
      valid = { strictCounting, buffer, months: months as 12 | 24 | 36 };
    }
  }

  const trips: TripDraft[] = [];
  if (!Array.isArray(raw.trips)) {
    errors.push('The trip list is missing.');
  } else if (raw.trips.length > MAX_TRIPS) {
    errors.push(`The backup has more than the maximum of ${MAX_TRIPS} trips.`);
  } else {
    raw.trips.forEach((t: unknown, i: number) => {
      const n = i + 1;
      if (!isRecord(t) || unknownKeys(t, ['left', 'returned', 'planned']).length) {
        errors.push(`Trip ${n} is not in the expected format.`);
        return;
      }
      const l = dateProblem(t.left);
      const r = dateProblem(t.returned);
      if (l || r) {
        if (l) errors.push(`Trip ${n}: the departure date ${l}.`);
        if (r) errors.push(`Trip ${n}: the return date ${r}.`);
        return;
      }
      const left = t.left as string;
      const returned = t.returned as string;
      if (t.planned !== undefined && typeof t.planned !== 'boolean') {
        errors.push(`Trip ${n}: "planned" must be true or false.`);
        return;
      }
      if (returned < left) {
        errors.push(`Trip ${n}: the return date is before the departure date.`);
        return;
      }
      const conflict = findConflict({ left, returned }, trips);
      if (conflict) {
        errors.push(
          `Trip ${n} (${describeTrip({ left, returned })}) ${conflict.kind === 'duplicate' ? 'duplicates' : 'overlaps'} another trip (${describeTrip(conflict.with)}).`,
        );
        return;
      }
      trips.push({ id: createTripId(), left, returned, planned: t.planned === true });
    });
  }

  if (typeof raw.exportedAt !== 'string') errors.push('The backup has no export date.');

  if (errors.length > 0 || !valid) {
    const shown = errors.slice(0, MAX_SHOWN_ERRORS);
    if (errors.length > shown.length) shown.push(`…and ${errors.length - shown.length} more.`);
    return { ok: false, errors: shown };
  }
  // Only a plain `YYYY-MM-DDT…` timestamp is shown; anything stranger (expanded years) is dropped.
  const day = /^(\d{4}-\d{2}-\d{2})T/.exec(raw.exportedAt as string)?.[1];
  const exportedAt = day && !dateProblem(day) ? day : null;
  return {
    ok: true,
    backup: {
      state: { residenceStart, trips, settings: valid },
      planned: trips.filter((t) => t.planned).length,
      exportedAt,
    },
  };
}
