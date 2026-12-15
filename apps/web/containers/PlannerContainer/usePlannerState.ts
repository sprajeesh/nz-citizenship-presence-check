'use client';

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  emptyState,
  exampleState,
  MAX_TRIPS,
  newTrip,
  type PlannerState,
  type Settings,
  type TripDraft,
} from '@/lib/state';
import {
  clearRemembered,
  hasHash,
  isRemembering,
  loadRemembered,
  readHash,
  saveRemembered,
  writeHash,
} from '@/lib/storage';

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

type Action =
  | { type: 'replace'; state: PlannerState }
  | { type: 'residence'; value: string }
  | { type: 'addTrip'; trip: TripDraft }
  | { type: 'addTrips'; trips: TripDraft[] }
  | { type: 'updateTrip'; id: string; patch: Partial<Omit<TripDraft, 'id'>> }
  | { type: 'deleteTrip'; id: string }
  | { type: 'settings'; patch: Partial<Settings> };

export function plannerReducer(state: PlannerState, action: Action): PlannerState {
  switch (action.type) {
    case 'replace':
      return action.state;
    case 'residence':
      return { ...state, residenceStart: action.value };
    case 'addTrip':
      return state.trips.length >= MAX_TRIPS
        ? state
        : { ...state, trips: [...state.trips, action.trip] };
    case 'addTrips':
      return { ...state, trips: [...state.trips, ...action.trips].slice(0, MAX_TRIPS) };
    case 'updateTrip':
      return {
        ...state,
        trips: state.trips.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t)),
      };
    case 'deleteTrip':
      return { ...state, trips: state.trips.filter((t) => t.id !== action.id) };
    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.patch } };
  }
}

const isBlank = (s: PlannerState) => !s.residenceStart && s.trips.length === 0;

/**
 * Planner state with URL-hash sync and opt-in "remember on this device".
 * State starts empty and is hydrated after mount so server and client markup match.
 */
export function usePlannerState() {
  const [state, dispatch] = useReducer(plannerReducer, undefined, emptyState);
  const [hydrated, setHydrated] = useState(false);
  const [remember, setRememberFlag] = useState(false);
  const [problem, setProblem] = useState<StorageProblem | null>(null);
  // Set when saved data could not be read: autosave must not replace it with a blank plan.
  const holdSave = useRef(false);

  useEffect(() => {
    const fromHash = readHash();
    const saved = loadRemembered();
    const initial = fromHash ?? (saved.status === 'ok' ? saved.state : null);
    if (initial) dispatch({ type: 'replace', state: initial });
    setRememberFlag(isRemembering());
    if (saved.status === 'unreadable') {
      holdSave.current = true;
      setProblem(saved.reason === 'newer' ? 'newer' : 'unreadable');
    } else if (saved.status === 'unavailable') {
      setProblem('unavailable');
    } else if (!fromHash && hasHash()) {
      setProblem('bad-link');
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeHash(isBlank(state) ? null : state);
    if (!remember) return;
    if (holdSave.current && isBlank(state)) return;
    holdSave.current = false;
    const result = saveRemembered(state);
    setProblem((p) =>
      result === 'ok' ? (p === 'quota' || p === 'unavailable' ? null : p) : result,
    );
  }, [state, hydrated, remember]);

  const setRemember = useCallback(
    (on: boolean) => {
      if (on) {
        const result = saveRemembered(state);
        if (result !== 'ok') {
          // Do not claim the plan is saved when it is not.
          setProblem(result);
          return;
        }
        setRememberFlag(true);
        setProblem((p) => (p === 'quota' || p === 'unavailable' ? null : p));
      } else {
        setRememberFlag(false);
        setProblem(clearRemembered() ? null : 'clear-failed');
      }
    },
    [state],
  );

  const actions = useMemo(
    () => ({
      setResidenceStart: (value: string) => dispatch({ type: 'residence', value }),
      addTrip: (init?: Partial<Omit<TripDraft, 'id'>>) =>
        dispatch({ type: 'addTrip', trip: { ...newTrip(), ...init } }),
      addTrips: (rows: Array<{ left: string; returned: string }>) =>
        dispatch({
          type: 'addTrips',
          trips: rows.map((r) => ({ ...newTrip(), left: r.left, returned: r.returned })),
        }),
      updateTrip: (id: string, patch: Partial<Omit<TripDraft, 'id'>>) =>
        dispatch({ type: 'updateTrip', id, patch }),
      deleteTrip: (id: string) => dispatch({ type: 'deleteTrip', id }),
      updateSettings: (patch: Partial<Settings>) => dispatch({ type: 'settings', patch }),
      loadExample: () => dispatch({ type: 'replace', state: exampleState() }),
      /** Replace the whole plan, e.g. from a validated backup. */
      replaceState: (next: PlannerState) => dispatch({ type: 'replace', state: next }),
      dismissProblem: () => setProblem(null),
      reset: () => {
        holdSave.current = false;
        dispatch({ type: 'replace', state: emptyState() });
        setRememberFlag(false);
        setProblem(clearRemembered() ? null : 'clear-failed');
        writeHash(null);
      },
    }),
    [],
  );

  return { state, hydrated, remember, setRemember, problem, actions };
}

export type PlannerApi = ReturnType<typeof usePlannerState>;
