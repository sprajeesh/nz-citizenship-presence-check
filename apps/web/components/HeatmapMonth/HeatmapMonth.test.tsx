import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { CellModel } from '@/lib/analysis';
import { buildMonths } from '@/lib/calendar';
import { HeatmapMonth } from './HeatmapMonth';

const cell = (date: string): CellModel => ({
  date,
  status: 'eligible',
  margin: 10,
  isBest: false,
  isToday: false,
  isPlanned: false,
  label: `${date} cell`,
});

describe('HeatmapMonth', () => {
  const month = buildMonths(['2027-05-01', '2027-05-02', '2027-05-03'].map(cell))[0]!;

  it('is a labelled region listing every day', () => {
    render(
      <HeatmapMonth month={month} selectedDate={null} focusDate="2027-05-02" onSelect={vi.fn()} />,
    );
    const region = screen.getByRole('region', { name: 'May 2027' });
    expect(within(region).getAllByRole('button')).toHaveLength(3);
  });

  it('makes only the focus date tabbable and marks the selected one', () => {
    render(
      <HeatmapMonth
        month={month}
        selectedDate="2027-05-03"
        focusDate="2027-05-02"
        onSelect={vi.fn()}
      />,
    );
    const tabbable = screen
      .getAllByRole('button')
      .filter((b) => b.getAttribute('tabindex') === '0');
    expect(tabbable.map((b) => b.dataset.date)).toEqual(['2027-05-02']);
    expect(screen.getByRole('button', { name: '2027-05-03 cell' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
