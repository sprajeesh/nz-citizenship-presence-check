import { z } from 'zod';
import { toDayNumber } from '../calendar/dates';

/** Dates outside this range are rejected as almost certainly typos. */
export const MIN_DATE = '1900-01-01';
export const MAX_DATE = '2200-12-31';
export const MAX_TRIPS = 100;

/** A real calendar date written YYYY-MM-DD, within the supported range. One error per bad value. */
export const isoDate = z.string().superRefine((s, ctx) => {
  const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return fail('Expected an ISO date (YYYY-MM-DD)');
  try {
    toDayNumber(s);
  } catch {
    return fail('Not a real calendar date');
  }
  if (s < MIN_DATE || s > MAX_DATE) fail(`Date must be between ${MIN_DATE} and ${MAX_DATE}`);
});

export const tripSchema = z
  .object({
    id: z.string().min(1).max(64),
    left: isoDate,
    returned: isoDate,
    planned: z.boolean().optional(),
  })
  .strict()
  .refine((t) => t.returned >= t.left, {
    message: 'returned must not be before left',
    path: ['returned'],
  });

export const inputSchema = z
  .object({
    residenceStart: isoDate,
    trips: z.array(tripSchema).max(MAX_TRIPS),
    strictCounting: z.boolean().optional(),
  })
  .strict();
