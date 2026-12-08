import { addYears, inputSchema, isoDate, toDayNumber } from '@kcp/domain';
import { z } from 'zod';

export const MAX_SCAN_YEARS = 5;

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
