import { formatDate } from '@/lib/format';
import type { ParsedRow } from '@/lib/paste';
import type { TripDraft } from '@/lib/state';
import { describeTrip, findConflict } from '@/lib/trips';

export type PreviewStatus = 'new' | 'invalid' | 'duplicate' | 'overlap' | 'limit';

export type PreviewRow = {
  line: number;
  status: PreviewStatus;
  left?: string;
  returned?: string;
  /** Why the row will not be imported. */
  message?: string;
};

/**
 * Classify parsed rows before anything is saved. Only `new` rows are imported; the rest are listed
 * with a reason, never dropped silently. The parser itself is untouched.
 */
export function previewImport(
  rows: ParsedRow[],
  existing: TripDraft[],
  capacity: number,
): PreviewRow[] {
  const accepted: TripDraft[] = [];
  return rows.map((r): PreviewRow => {
    const base = { line: r.line, left: r.left, returned: r.returned };
    if (r.error || !r.left || !r.returned) {
      return { ...base, status: 'invalid', message: r.error ?? 'Could not read this line.' };
    }
    const candidate = { left: r.left, returned: r.returned };
    const conflict = findConflict(candidate, [...existing, ...accepted]);
    if (conflict) {
      const fromPaste = conflict.with.id.startsWith('line-');
      const other = fromPaste
        ? `line ${conflict.with.id.slice(5)} (${describeTrip(conflict.with)})`
        : `your trip from ${describeTrip(conflict.with)}`;
      return {
        ...base,
        status: conflict.kind,
        message:
          conflict.kind === 'duplicate'
            ? fromPaste
              ? `Same dates as ${other}.`
              : 'Already in your list.'
            : `Overlaps ${other}.`,
      };
    }
    if (accepted.length >= capacity) {
      return { ...base, status: 'limit', message: 'Over the maximum number of trips.' };
    }
    accepted.push({ id: `line-${r.line}`, ...candidate, planned: false });
    return { ...base, status: 'new' };
  });
}

export const rowLabel = (r: PreviewRow) =>
  r.left && r.returned ? `${formatDate(r.left)} to ${formatDate(r.returned)}` : `Line ${r.line}`;
