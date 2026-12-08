import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { CellModel } from '@/lib/analysis';
import { HeatmapCell } from './HeatmapCell';

const base: CellModel = {
  date: '2027-06-07',
  status: 'eligible',
  margin: 6,
  isBest: false,
  isToday: false,
  isPlanned: false,
  label: '7 June 2027, eligible, 6 days to spare',
};
const setup = (
  cell: Partial<CellModel> = {},
  props: { selected?: boolean; tabbable?: boolean } = {},
) => {
  const onSelect = vi.fn();
  render(
    <HeatmapCell
      cell={{ ...base, ...cell }}
      selected={props.selected ?? false}
      tabbable={props.tabbable ?? true}
      onSelect={onSelect}
    />,
  );
  return onSelect;
};

describe('HeatmapCell', () => {
  it('uses the full description as its accessible name', () => {
    setup();
    expect(
      screen.getByRole('button', { name: '7 June 2027, eligible, 6 days to spare' }),
    ).toBeInTheDocument();
  });

  it('adds best, planned and today to the name', () => {
    setup({ isBest: true, isPlanned: true, isToday: true });
    expect(screen.getByRole('button').getAttribute('aria-label')).toMatch(
      /best date, planned trip, today$/,
    );
  });

  it('selects its date on click and reflects selection', async () => {
    const onSelect = setup({}, { selected: true });
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button'));
    expect(onSelect).toHaveBeenCalledWith('2027-06-07');
  });

  it('is only tabbable when it holds focus', () => {
    setup({}, { tabbable: false });
    expect(screen.getByRole('button')).toHaveAttribute('tabindex', '-1');
  });

  it('exposes the status for styling', () => {
    setup({ status: 'unavailable' });
    expect(screen.getByRole('button')).toHaveAttribute('data-status', 'unavailable');
  });
});
