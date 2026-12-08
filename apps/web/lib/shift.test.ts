import { describe, expect, it } from 'vitest';
import { shiftIso } from './shift';

describe('shiftIso', () => {
  it('moves forwards and backwards across months and leap days', () => {
    expect(shiftIso('2027-03-25', 7)).toBe('2027-04-01');
    expect(shiftIso('2027-03-01', -1)).toBe('2027-02-28');
    expect(shiftIso('2028-02-28', 1)).toBe('2028-02-29');
    expect(shiftIso('2027-03-25', 0)).toBe('2027-03-25');
  });
});
