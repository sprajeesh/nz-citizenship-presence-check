import { describe, expect, it } from 'vitest';
import {
  canBePlanned,
  isFutureTrip,
  findConflict,
  hasBlockingIssue,
  sortTrips,
  summarizeTrips,
  tripIssues,
  tripLength,
  validateTrip,
} from './trips';

const t = (id: string, left: string, returned: string) => ({ id, left, returned, planned: false });

describe('tripLength', () => {
  it('counts days between dates', () => {
    expect(tripLength(t('a', '2022-03-12', '2022-05-21'))).toBe(70);
  });
  it('is null when incomplete or reversed', () => {
    expect(tripLength(t('a', '', '2022-05-21'))).toBeNull();
    expect(tripLength(t('a', '2022-05-21', '2022-03-12'))).toBeNull();
  });
});

describe('tripIssues', () => {
  it('flags missing dates but not a blank new row', () => {
    expect(tripIssues([t('a', '', ''), t('b', '2022-01-01', '')])).toEqual({
      b: 'Enter both dates.',
    });
  });
  it('flags reversed dates', () => {
    expect(tripIssues([t('a', '2022-02-01', '2022-01-01')]).a).toMatch(/before/);
  });
  it('flags overlapping trips on both rows, not touching ones', () => {
    const overlap = tripIssues([
      t('a', '2022-01-01', '2022-01-10'),
      t('b', '2022-01-05', '2022-01-20'),
    ]);
    expect(Object.keys(overlap).sort()).toEqual(['a', 'b']);
    expect(
      tripIssues([t('a', '2022-01-01', '2022-01-10'), t('b', '2022-01-10', '2022-01-20')]),
    ).toEqual({});
  });
});

describe('sortTrips', () => {
  it('orders by departure with incomplete trips last, without mutating', () => {
    const input = [
      t('d', '2021-01-01', ''),
      t('c', '', ''),
      t('b', '2023-01-01', '2023-01-02'),
      t('a', '2022-01-01', '2022-01-02'),
    ];
    expect(sortTrips(input).map((x) => x.id)).toEqual(['a', 'b', 'd', 'c']);
    expect(input[0]?.id).toBe('d');
  });
});

describe('findConflict', () => {
  const others = [t('a', '2022-01-01', '2022-01-10')];
  it('finds duplicates before overlaps', () => {
    expect(findConflict({ left: '2022-01-01', returned: '2022-01-10' }, others)?.kind).toBe(
      'duplicate',
    );
    expect(findConflict({ left: '2022-01-05', returned: '2022-01-12' }, others)?.kind).toBe(
      'overlap',
    );
  });
  it('allows touching trips and incomplete input', () => {
    expect(findConflict({ left: '2022-01-10', returned: '2022-01-12' }, others)).toBeNull();
    expect(findConflict({ left: '', returned: '2022-01-12' }, others)).toBeNull();
  });
});

describe('summarizeTrips', () => {
  it('totals complete trips only', () => {
    expect(
      summarizeTrips([{ ...t('a', '2022-01-01', '2022-01-11'), planned: true }, t('b', '', '')]),
    ).toEqual({ count: 2, totalDays: 10, planned: 1 });
  });
});

describe('validateTrip', () => {
  const others = [t('a', '2022-01-01', '2022-01-10')];
  it('asks for missing dates', () => {
    expect(validateTrip({ left: '', returned: '' }, others, '')).toEqual({
      left: 'Enter the departure date.',
      returned: 'Enter the return date.',
    });
  });
  it('rejects a return before departure', () => {
    expect(
      validateTrip({ left: '2022-02-01', returned: '2022-01-20' }, others, '').returned,
    ).toMatch(/cannot be before/);
  });
  it('names the conflicting dates', () => {
    expect(
      validateTrip({ left: '2022-01-05', returned: '2022-01-20' }, others, '').conflict,
    ).toMatch(/1 Jan 2022 to 10 Jan 2022/);
    expect(
      validateTrip({ left: '2022-01-01', returned: '2022-01-10' }, others, '').conflict,
    ).toMatch(/already have this trip/);
  });
  it('only warns about a trip before the residence start', () => {
    const v = validateTrip({ left: '2018-01-01', returned: '2018-01-10' }, [], '2019-04-05');
    expect(v.warning).toMatch(/before your residence visa started/);
    expect(hasBlockingIssue(v)).toBe(false);
  });
});

describe('canBePlanned', () => {
  it('needs a return date of today or later', () => {
    expect(canBePlanned('', '2026-06-10')).toBe(false);
    expect(canBePlanned('2026-6-10', '2026-06-10')).toBe(false);
    expect(canBePlanned('2026-06-09', '2026-06-10')).toBe(false);
    expect(canBePlanned('2026-06-10', '2026-06-10')).toBe(true);
    expect(canBePlanned('2026-06-11', '2026-06-10')).toBe(true);
  });
});

describe('isFutureTrip', () => {
  it('needs both dates today or later', () => {
    expect(isFutureTrip('2026-06-10', '2026-06-12', '2026-06-10')).toBe(true);
    expect(isFutureTrip('2026-06-09', '2026-06-12', '2026-06-10')).toBe(false);
    expect(isFutureTrip('', '2026-06-12', '2026-06-10')).toBe(false);
    expect(isFutureTrip('2026-06-11', '', '2026-06-10')).toBe(false);
  });
});
