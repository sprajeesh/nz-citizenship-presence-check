import { describe, expect, expectTypeOf, it } from 'vitest';
import type { z } from 'zod';
import { inputSchema, isoDate, MAX_TRIPS, tripSchema } from '../../src/model/schemas';
import type { Input, Trip } from '../../src/model/types';

const input = { residenceStart: '2019-04-05', trips: [] };

const paths = (r: z.SafeParseReturnType<unknown, unknown>) =>
  r.success ? null : r.error.issues.map((i) => i.path.join('.'));

describe('isoDate', () => {
  it('accepts a real date', () => {
    expect(isoDate.safeParse('2024-02-29').success).toBe(true);
  });

  it.each([
    ['wrong format', '01-05-2027'],
    ['impossible date', '2027-02-30'],
    ['out of range', '3000-01-01'],
    ['before range', '1899-12-31'],
  ])('rejects %s with a single error', (_n, value) => {
    const r = isoDate.safeParse(value);
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues).toHaveLength(1);
  });
});

describe('tripSchema', () => {
  it('rejects return before departure at the returned field', () => {
    const r = tripSchema.safeParse({ id: 'a', left: '2022-02-02', returned: '2022-02-01' });
    expect(paths(r)).toEqual(['returned']);
  });

  it('rejects unknown fields and empty ids', () => {
    expect(
      tripSchema.safeParse({ id: 'a', left: '2022-01-01', returned: '2022-01-02', x: 1 }).success,
    ).toBe(false);
    expect(
      tripSchema.safeParse({ id: '', left: '2022-01-01', returned: '2022-01-02' }).success,
    ).toBe(false);
  });
});

describe('inputSchema', () => {
  it('accepts a valid input', () => {
    expect(inputSchema.safeParse(input).success).toBe(true);
  });

  it('points at the failing trip', () => {
    const trips = [{ id: 'a', left: '2022-02-02', returned: '2022-02-01' }];
    expect(paths(inputSchema.safeParse({ ...input, trips }))).toEqual(['trips.0.returned']);
  });

  it(`rejects more than ${MAX_TRIPS} trips`, () => {
    const trips = Array.from({ length: MAX_TRIPS + 1 }, (_, i) => ({
      id: `t${i}`,
      left: '2022-01-01',
      returned: '2022-01-02',
    }));
    expect(paths(inputSchema.safeParse({ ...input, trips }))).toContain('trips');
  });

  it('rejects unknown fields', () => {
    expect(inputSchema.safeParse({ ...input, extra: 1 }).success).toBe(false);
  });

  it('accepts every value of the hand-written domain types', () => {
    expectTypeOf<Input>().toMatchTypeOf<z.infer<typeof inputSchema>>();
    expectTypeOf<Trip>().toMatchTypeOf<z.infer<typeof tripSchema>>();
  });
});
