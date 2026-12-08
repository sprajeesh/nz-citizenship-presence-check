import { describe, expect, it } from 'vitest';
import { tripIssues, tripLength } from './trips';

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
