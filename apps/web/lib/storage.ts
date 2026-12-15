import { decodeState, encodeState, parseState, type PlannerState } from './state';

const STATE_KEY = 'kcp:state';
const REMEMBER_KEY = 'kcp:remember';
/** A saved copy that could not be read is kept here, untouched, instead of being overwritten. */
const QUARANTINE_KEY = 'kcp:state:unreadable';

/** Version of the saved envelope. Older saves (a bare compressed string) are still read. */
export const STORAGE_VERSION = 1;

export type LoadResult =
  | { status: 'off' }
  | { status: 'empty' }
  | { status: 'ok'; state: PlannerState }
  /** Saved data exists but cannot be used: damaged, or written by a newer version. */
  | { status: 'unreadable'; reason: 'damaged' | 'newer' }
  | { status: 'unavailable' };

/** Something the user should know about saving or loading. `null` means all is well. */
export type StorageProblem =
  /** Saved data could not be read. A copy was set aside and nothing has been overwritten. */
  | 'unreadable'
  | 'newer'
  /** The link's plan could not be read. */
  | 'bad-link'
  | 'quota'
  | 'unavailable'
  /** Saved data could not be confirmed removed. */
  | 'clear-failed';

export type SaveResult = 'ok' | 'quota' | 'unavailable';

class Unavailable extends Error {}

/** localStorage can throw (private mode, blocked site data), so every access is guarded. */
function store(): Storage {
  try {
    return window.localStorage;
  } catch {
    throw new Unavailable();
  }
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

const isQuota = (e: unknown) =>
  e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22);

/** Never include the value in an error: it is personal data. */
function classify(e: unknown): Exclude<SaveResult, 'ok'> {
  return isQuota(e) ? 'quota' : 'unavailable';
}

export function readHash(): PlannerState | null {
  const raw = window.location.hash.replace(/^#/, '');
  return raw ? decodeState(raw) : null;
}

/** True when the URL carries a plan, whether or not it can be read. */
export const hasHash = () => window.location.hash.length > 1;

/** Write (or clear) the shareable state in the URL hash without adding history entries. */
export function writeHash(state: PlannerState | null) {
  const hash = state ? `#${encodeState(state)}` : '';
  const url = `${window.location.pathname}${window.location.search}${hash}`;
  safe(() => window.history.replaceState(null, '', url), undefined);
}

export const isRemembering = () => safe(() => store().getItem(REMEMBER_KEY) === '1', false);

/** Parse a saved value: the versioned envelope, or the legacy compressed string. */
function parseSaved(raw: string): LoadResult {
  if (raw.startsWith('{')) {
    try {
      const env: unknown = JSON.parse(raw);
      const v = (env as { v?: unknown } | null)?.v;
      if (typeof v === 'number' && v > STORAGE_VERSION) {
        return { status: 'unreadable', reason: 'newer' };
      }
      const state = v === STORAGE_VERSION ? parseState((env as { state?: unknown }).state) : null;
      return state ? { status: 'ok', state } : { status: 'unreadable', reason: 'damaged' };
    } catch {
      return { status: 'unreadable', reason: 'damaged' };
    }
  }
  const state = decodeState(raw);
  return state ? { status: 'ok', state } : { status: 'unreadable', reason: 'damaged' };
}

/**
 * Load the saved plan if "remember" is on. A copy that cannot be read is moved to a quarantine key
 * rather than left to be overwritten by the next autosave.
 */
export function loadRemembered(): LoadResult {
  try {
    const ls = store();
    if (ls.getItem(REMEMBER_KEY) !== '1') return { status: 'off' };
    const raw = ls.getItem(STATE_KEY);
    if (!raw) return { status: 'empty' };
    const result = parseSaved(raw);
    if (result.status === 'unreadable') {
      safe(() => {
        ls.setItem(QUARANTINE_KEY, raw);
        ls.removeItem(STATE_KEY);
      }, undefined);
    }
    return result;
  } catch {
    return { status: 'unavailable' };
  }
}

/** Save the plan. The state is written before the flag so a failed write never claims success. */
export function saveRemembered(state: PlannerState): SaveResult {
  try {
    const ls = store();
    ls.setItem(STATE_KEY, JSON.stringify({ v: STORAGE_VERSION, state }));
    ls.setItem(REMEMBER_KEY, '1');
    return 'ok';
  } catch (e) {
    return classify(e);
  }
}

/**
 * Remove everything this app saved and confirm it is gone. Returns false if anything may remain.
 * If storage cannot be reached at all, nothing was ever saved there, so that counts as cleared.
 */
export function clearRemembered(): boolean {
  let ls: Storage;
  try {
    ls = store();
  } catch {
    return true;
  }
  try {
    const keys = [STATE_KEY, REMEMBER_KEY, QUARANTINE_KEY];
    for (const key of keys) ls.removeItem(key);
    return keys.every((key) => ls.getItem(key) === null);
  } catch {
    return false;
  }
}
