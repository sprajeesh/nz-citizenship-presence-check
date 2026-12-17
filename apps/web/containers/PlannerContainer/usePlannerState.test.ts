import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { exampleState } from '@/lib/testState';
import { saveRemembered, writeHash } from '@/lib/storage';
import { plannerReducer, usePlannerState } from './usePlannerState';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('plannerReducer', () => {
  it('edits residence, trips and settings immutably', () => {
    const start = exampleState();
    const next = plannerReducer(start, { type: 'updateTrip', id: 'a', patch: { planned: true } });
    expect(next.trips.find((t) => t.id === 'a')?.planned).toBe(true);
    expect(start.trips.find((t) => t.id === 'a')?.planned).toBe(false);
    expect(plannerReducer(start, { type: 'deleteTrip', id: 'a' }).trips).toHaveLength(3);
    expect(plannerReducer(start, { type: 'settings', patch: { buffer: 5 } }).settings.buffer).toBe(
      5,
    );
    expect(plannerReducer(start, { type: 'residence', value: '2020-01-01' }).residenceStart).toBe(
      '2020-01-01',
    );
  });

  it('appends imported trips and respects the cap', () => {
    const start = exampleState();
    const next = plannerReducer(start, {
      type: 'addTrips',
      trips: [{ id: 'n1', left: '2020-01-01', returned: '2020-01-05', planned: false }],
    });
    expect(next.trips).toHaveLength(5);
    const many = Array.from({ length: 150 }, (_, i) => ({
      id: `m${i}`,
      left: '',
      returned: '',
      planned: false,
    }));
    expect(plannerReducer(start, { type: 'addTrips', trips: many }).trips).toHaveLength(100);
  });

  it('stops adding trips at the cap', () => {
    const trip = { id: 'x', left: '', returned: '', planned: false };
    const full = {
      ...exampleState(),
      trips: Array.from({ length: 100 }, (_, i) => ({ ...trip, id: `t${i}` })),
    };
    expect(plannerReducer(full, { type: 'addTrip', trip }).trips).toHaveLength(100);
  });
});

describe('usePlannerState', () => {
  it('starts empty and hydrates from the URL hash', () => {
    writeHash(exampleState());
    const { result } = renderHook(() => usePlannerState());
    expect(result.current.hydrated).toBe(true);
    expect(result.current.state).toEqual(exampleState());
  });

  it('mirrors changes into the URL hash', () => {
    const { result } = renderHook(() => usePlannerState());
    act(() => result.current.actions.replaceState(exampleState()));
    expect(window.location.hash.length).toBeGreaterThan(10);
    act(() => result.current.actions.setResidenceStart('2020-02-02'));
    expect(result.current.state.residenceStart).toBe('2020-02-02');
  });

  it('adds a blank trip', () => {
    const { result } = renderHook(() => usePlannerState());
    act(() => result.current.actions.addTrip());
    expect(result.current.state.trips).toHaveLength(1);
    expect(result.current.state.trips[0]).toMatchObject({ left: '', returned: '', planned: false });
  });

  it('does not touch localStorage unless remembering is switched on', () => {
    const { result } = renderHook(() => usePlannerState());
    act(() => result.current.actions.replaceState(exampleState()));
    expect(localStorage.length).toBe(0);
    act(() => result.current.setRemember(true));
    expect(localStorage.getItem('kcp:state')).not.toBeNull();
    act(() => result.current.setRemember(false));
    expect(localStorage.length).toBe(0);
  });

  it('restores remembered state on a later visit', () => {
    const first = renderHook(() => usePlannerState());
    act(() => first.result.current.actions.replaceState(exampleState()));
    act(() => first.result.current.setRemember(true));
    first.unmount();
    window.history.replaceState(null, '', '/');
    const second = renderHook(() => usePlannerState());
    expect(second.result.current.state).toEqual(exampleState());
    expect(second.result.current.remember).toBe(true);
  });

  it('reset clears state, hash and storage', () => {
    const { result } = renderHook(() => usePlannerState());
    act(() => result.current.actions.replaceState(exampleState()));
    act(() => result.current.setRemember(true));
    act(() => result.current.actions.reset());
    expect(result.current.state.trips).toEqual([]);
    expect(result.current.remember).toBe(false);
    expect(window.location.hash).toBe('');
    expect(localStorage.length).toBe(0);
  });
});

describe('usePlannerState storage handling', () => {
  it('restores a remembered plan after a reload', () => {
    saveRemembered(exampleState());
    const { result } = renderHook(() => usePlannerState());
    expect(result.current.state).toEqual(exampleState());
    expect(result.current.remember).toBe(true);
    expect(result.current.problem).toBeNull();
  });

  it('does not overwrite unreadable saved data with a blank plan', () => {
    localStorage.setItem('kcp:remember', '1');
    localStorage.setItem('kcp:state', '{broken');
    const { result } = renderHook(() => usePlannerState());
    expect(result.current.problem).toBe('unreadable');
    expect(result.current.state.trips).toEqual([]);
    expect(localStorage.getItem('kcp:state')).toBeNull();
    expect(localStorage.getItem('kcp:state:unreadable')).toBe('{broken');
    // Entering data afterwards saves normally.
    act(() => result.current.actions.setResidenceStart('2022-01-01'));
    expect(localStorage.getItem('kcp:state')).toContain('2022-01-01');
  });

  it('tells the user when the link cannot be read', () => {
    window.history.replaceState(null, '', '/#garbage');
    const { result } = renderHook(() => usePlannerState());
    expect(result.current.problem).toBe('bad-link');
    expect(result.current.state.trips).toEqual([]);
  });

  it('reports quota errors on turning remember on, and stays off', () => {
    const { result } = renderHook(() => usePlannerState());
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    act(() => result.current.setRemember(true));
    expect(result.current.remember).toBe(false);
    expect(result.current.problem).toBe('quota');
    act(() => result.current.actions.dismissProblem());
    expect(result.current.problem).toBeNull();
  });

  it('reports a quota error that happens while autosaving', () => {
    saveRemembered(exampleState());
    const { result } = renderHook(() => usePlannerState());
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    act(() => result.current.actions.setResidenceStart('2021-05-05'));
    expect(result.current.problem).toBe('quota');
    expect(result.current.state.residenceStart).toBe('2021-05-05');
  });

  it('reset clears the plan, the saved copy and the link, and it stays cleared on reload', () => {
    saveRemembered(exampleState());
    const first = renderHook(() => usePlannerState());
    act(() => first.result.current.actions.reset());
    expect(first.result.current.state.trips).toEqual([]);
    expect(first.result.current.remember).toBe(false);
    expect(localStorage.length).toBe(0);
    expect(window.location.hash).toBe('');
    first.unmount();
    const second = renderHook(() => usePlannerState());
    expect(second.result.current.state.trips).toEqual([]);
    expect(second.result.current.problem).toBeNull();
  });

  it('reset reports when saved data cannot be confirmed removed', () => {
    saveRemembered(exampleState());
    const { result } = renderHook(() => usePlannerState());
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => undefined);
    act(() => result.current.actions.reset());
    expect(result.current.problem).toBe('clear-failed');
  });

  it('replaceState swaps the whole plan', () => {
    const { result } = renderHook(() => usePlannerState());
    act(() => result.current.actions.replaceState(exampleState()));
    expect(result.current.state).toEqual(exampleState());
  });
});
