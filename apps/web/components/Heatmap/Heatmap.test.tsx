import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { CellModel } from '@/lib/analysis';
import { buildMonths } from '@/lib/calendar';
import { Heatmap } from './Heatmap';

const cell = (date: string): CellModel => ({
  date,
  status: 'eligible',
  margin: 10,
  isBest: false,
  isToday: false,
  isPlanned: false,
  label: `${date} cell`,
});
const months = buildMonths(['2027-04-30', '2027-05-01', '2027-05-02'].map(cell));

describe('Heatmap', () => {
  it('renders a section per month', () => {
    render(
      <Heatmap
        months={months}
        selectedDate={null}
        focusDate="2027-05-01"
        onSelect={vi.fn()}
        onMove={vi.fn()}
      />,
    );
    expect(screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))).toEqual([
      'April 2027',
      'May 2027',
    ]);
  });

  it.each([
    ['{ArrowLeft}', -1],
    ['{ArrowRight}', 1],
    ['{ArrowUp}', -7],
    ['{ArrowDown}', 7],
  ])('turns %s into a move of %i days', async (key, delta) => {
    const onMove = vi.fn();
    render(
      <Heatmap
        months={months}
        selectedDate={null}
        focusDate="2027-05-01"
        onSelect={vi.fn()}
        onMove={onMove}
      />,
    );
    screen.getByRole('button', { name: '2027-05-01 cell' }).focus();
    await userEvent.keyboard(key);
    expect(onMove).toHaveBeenCalledWith(delta);
  });

  it('ignores other keys', async () => {
    const onMove = vi.fn();
    render(
      <Heatmap
        months={months}
        selectedDate={null}
        focusDate="2027-05-01"
        onSelect={vi.fn()}
        onMove={onMove}
      />,
    );
    screen.getByRole('button', { name: '2027-05-01 cell' }).focus();
    await userEvent.keyboard('a');
    expect(onMove).not.toHaveBeenCalled();
  });

  it('moves DOM focus to the new focus date when focus was inside the grid', () => {
    const { rerender } = render(
      <Heatmap
        months={months}
        selectedDate={null}
        focusDate="2027-05-01"
        onSelect={vi.fn()}
        onMove={vi.fn()}
      />,
    );
    screen.getByRole('button', { name: '2027-05-01 cell' }).focus();
    rerender(
      <Heatmap
        months={months}
        selectedDate={null}
        focusDate="2027-05-02"
        onSelect={vi.fn()}
        onMove={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: '2027-05-02 cell' })).toHaveFocus();
  });
});
