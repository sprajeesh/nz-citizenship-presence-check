import { describe, expect, it } from 'vitest';
import { compressToEncodedURIComponent } from 'lz-string';
import { decodeState, emptyState, encodeState, validTrips } from './state';
import { exampleState } from '@/lib/testState';

describe('encode/decode', () => {
  it('round-trips the example state', () => {
    const state = exampleState();
    expect(decodeState(encodeState(state))).toEqual(state);
  });

  it('is compact and URL safe', () => {
    const encoded = encodeState(exampleState());
    expect(encoded).toMatch(/^[A-Za-z0-9+\-$]+$/);
    expect(encoded.length).toBeLessThan(JSON.stringify(exampleState()).length);
  });

  it('rejects garbage and bad shapes', () => {
    expect(decodeState('not-valid')).toBeNull();
    expect(decodeState('')).toBeNull();
    const bad = (v: unknown) => decodeState(compressToEncodedURIComponent(JSON.stringify(v)));
    expect(bad({ residenceStart: 'tomorrow', trips: [] })).toBeNull();
    expect(bad({ residenceStart: '', trips: 'x' })).toBeNull();
    expect(bad({ residenceStart: '', trips: [{ id: 1 }] })).toBeNull();
    expect(
      bad({ residenceStart: '', trips: Array(101).fill({ id: 'a', left: '', returned: '' }) }),
    ).toBeNull();
  });

  it('clamps unknown settings to defaults', () => {
    const decoded = decodeState(
      compressToEncodedURIComponent(
        JSON.stringify({ residenceStart: '', trips: [], settings: { months: 7, buffer: 99 } }),
      ),
    );
    expect(decoded?.settings).toEqual({ strictCounting: false, buffer: 0, months: 24 });
  });
});

describe('validTrips', () => {
  it('drops incomplete and reversed rows', () => {
    const trips = validTrips([
      { id: 'a', left: '2022-01-01', returned: '2022-01-05', planned: false },
      { id: 'b', left: '', returned: '2022-01-05', planned: false },
      { id: 'c', left: '2022-02-05', returned: '2022-02-01', planned: false },
    ]);
    expect(trips.map((t) => t.id)).toEqual(['a']);
  });

  it('starts empty', () => {
    expect(emptyState().trips).toEqual([]);
  });
});
