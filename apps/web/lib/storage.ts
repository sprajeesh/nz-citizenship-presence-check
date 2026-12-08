import { decodeState, encodeState, type PlannerState } from './state';

const STATE_KEY = 'kcp:state';
const REMEMBER_KEY = 'kcp:remember';

/** localStorage can throw (private mode, blocked site data), so every access is guarded. */
function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export function readHash(): PlannerState | null {
  const raw = window.location.hash.replace(/^#/, '');
  return raw ? decodeState(raw) : null;
}

/** Write (or clear) the shareable state in the URL hash without adding history entries. */
export function writeHash(state: PlannerState | null) {
  const hash = state ? `#${encodeState(state)}` : '';
  const url = `${window.location.pathname}${window.location.search}${hash}`;
  safe(() => window.history.replaceState(null, '', url), undefined);
}

export const isRemembering = () => safe(() => localStorage.getItem(REMEMBER_KEY) === '1', false);

export function loadRemembered(): PlannerState | null {
  if (!isRemembering()) return null;
  const raw = safe(() => localStorage.getItem(STATE_KEY), null);
  return raw ? decodeState(raw) : null;
}

export function saveRemembered(state: PlannerState) {
  safe(() => {
    localStorage.setItem(REMEMBER_KEY, '1');
    localStorage.setItem(STATE_KEY, encodeState(state));
  }, undefined);
}

export function clearRemembered() {
  safe(() => {
    localStorage.removeItem(REMEMBER_KEY);
    localStorage.removeItem(STATE_KEY);
  }, undefined);
}
