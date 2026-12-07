export type Trip = { id: string; left: string; returned: string; planned?: boolean };
export type Input = { residenceStart: string; trips: Trip[]; strictCounting?: boolean };
export type PeriodResult = {
  index: 1 | 2 | 3 | 4 | 5;
  start: string;
  end: string;
  daysPresent: number;
  spare: number;
};
export type DateResult = {
  date: string;
  status: 'eligible' | 'ineligible' | 'unavailable';
  periods: PeriodResult[];
  total: number;
  /** min(lowestPeriod - 240, total - 1350) */
  margin: number;
  failing: Array<'period' | 'total'>;
  /** Trips that reduced the failing period(s). */
  blamedTripIds: string[];
};
