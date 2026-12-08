import { describe, expect, it } from 'vitest';
import { formatDate, plural } from './format';

describe('formatDate', () => {
  it('formats short, long, day-month and month', () => {
    expect(formatDate('2027-04-10')).toBe('10 Apr 2027');
    expect(formatDate('2027-06-07', 'long')).toBe('7 June 2027');
    expect(formatDate('2027-04-10', 'dayMonth')).toBe('10 Apr');
    expect(formatDate('2027-04-10', 'month')).toBe('April 2027');
  });
});

describe('plural', () => {
  it('pluralises', () => {
    expect(plural(1, 'day')).toBe('1 day');
    expect(plural(6, 'day')).toBe('6 days');
    expect(plural(0, 'day')).toBe('0 days');
  });
});
