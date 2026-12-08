import { describe, expect, it } from 'vitest';
import { todayIso } from './today';

describe('todayIso', () => {
  it('uses the local calendar date, zero padded', () => {
    expect(todayIso(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
    expect(todayIso(new Date(2027, 11, 31, 0, 0))).toBe('2027-12-31');
  });
});
