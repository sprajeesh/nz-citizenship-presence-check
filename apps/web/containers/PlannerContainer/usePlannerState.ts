'use client';

import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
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
  isRemembering,
  loadRemembered,
  readHash,
  saveRemembered,
  writeHash,
} from '@/lib/storage';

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

  useEffect(() => {
    const initial = readHash() ?? loadRemembered();
    if (initial) dispatch({ type: 'replace', state: initial });
    setRememberFlag(isRemembering());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeHash(isBlank(state) ? null : state);
    if (remember) saveRemembered(state);
  }, [state, hydrated, remember]);

  const setRemember = useCallback(
    (on: boolean) => {
      setRememberFlag(on);
      if (on) saveRemembered(state);
      else clearRemembered();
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
      reset: () => {
        dispatch({ type: 'replace', state: emptyState() });
        setRememberFlag(false);
        clearRemembered();
        writeHash(null);
      },
    }),
    [],
  );

  return { state, hydrated, remember, setRemember, actions };
}

export type PlannerApi = ReturnType<typeof usePlannerState>;
