import type { DateResult } from './model/types';

/** An eligible result with at least `minMargin` days to spare. */
export const isOk = (r: DateResult, minMargin: number) =>
  r.status === 'eligible' && r.margin >= minMargin;
