import { describe, expect, it } from 'vitest';
import { REQUIRED_DAYS_PER_PERIOD, REQUIRED_DAYS_TOTAL } from './index';

describe('constants', () => {
  it('match the legislation', () => {
    expect(REQUIRED_DAYS_PER_PERIOD).toBe(240);
    expect(REQUIRED_DAYS_TOTAL).toBe(1350);
  });
});
