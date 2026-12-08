import { addYears, toDayNumber } from '@kcp/domain';
import { z } from 'zod';

const MIN_DATE = '1900-01-01';
const MAX_DATE = '2200-12-31';
export const MAX_TRIPS = 100;
export const MAX_SCAN_YEARS = 5;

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

export const evaluateBody = z.object({ input: inputSchema, applicationDate: isoDate }).strict();

export const scanBody = z
  .object({
    input: inputSchema,
    from: isoDate,
    to: isoDate,
    minMargin: z.number().int().min(-1000).max(1000).default(0),
  })
  .strict()
  .superRefine((b, ctx) => {
    if (b.to < b.from) {
      ctx.addIssue({ code: 'custom', path: ['to'], message: '`to` must not be before `from`' });
    } else if (toDayNumber(b.to) > addYears(toDayNumber(b.from), MAX_SCAN_YEARS)) {
      ctx.addIssue({
        code: 'custom',
        path: ['to'],
        message: `Range is capped at ${MAX_SCAN_YEARS} years`,
      });
    }
  });
