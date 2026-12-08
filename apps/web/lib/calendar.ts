import { toDayNumber } from '@kcp/domain';
import { formatDate } from './format';
import type { CellModel } from './analysis';

export type Month = {
  key: string;
  title: string;
  /** Empty slots before day 1 so weeks start on Monday. */
  blanks: number;
  cells: CellModel[];
};

/** Monday-first weekday index (0 = Monday) for an ISO date. 1970-01-01 was a Thursday. */
export function weekdayIndex(iso: string): number {
  return (((toDayNumber(iso) + 3) % 7) + 7) % 7;
}

/** Group consecutive cells into calendar months. */
export function buildMonths(cells: CellModel[]): Month[] {
  const months: Month[] = [];
  for (const cell of cells) {
    const key = cell.date.slice(0, 7);
    let month = months[months.length - 1];
    if (month?.key !== key) {
      month = {
        key,
        title: formatDate(`${key}-01`, 'month'),
        blanks: weekdayIndex(`${key}-01`),
        cells: [],
      };
      months.push(month);
    }
    month.cells.push(cell);
  }
  return months;
}
