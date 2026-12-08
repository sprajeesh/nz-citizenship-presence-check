import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { DayDetailView } from '@/lib/dayDetail';
import { DayDetail } from './DayDetail';

const period = (index: number, daysPresent: number) => ({
  index,
  range: `range ${index}`,
  daysPresent,
  spare: daysPresent - 240,
  fill: 0.7,
  threshold: 0.66,
  pass: daysPresent >= 240,
});
const view: DayDetailView = {
  title: '14 June 2027',
  statusText: 'Not eligible, 1 day short.',
  periods: [period(1, 246), period(2, 314), period(3, 365), period(4, 239), period(5, 263)],
  total: { value: 1427, required: 1350, fill: 0.78, threshold: 0.74, pass: true },
  why: 'Why this date fails: period 4 has 239 days, 1 day short of 240.',
  blamedTrips: [{ id: 'b', label: 'Trip 2 (7 Feb to 14 Aug 2023)' }],
};

describe('DayDetail', () => {
  it('shows the date, status, five periods and the total', () => {
    render(<DayDetail view={view} onJumpToTrip={vi.fn()} />);
    expect(screen.getByRole('heading', { name: '14 June 2027' })).toBeInTheDocument();
    expect(screen.getByText('Not eligible, 1 day short.')).toBeInTheDocument();
    expect(screen.getAllByRole('meter')).toHaveLength(6);
    expect(screen.getByText(/239 \/ 240 days · 1 day short/)).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Total across five periods' })).toBeInTheDocument();
  });

  it('explains the failure and jumps to the responsible trip', async () => {
    const onJumpToTrip = vi.fn();
    render(<DayDetail view={view} onJumpToTrip={onJumpToTrip} />);
    expect(screen.getByText(/Why this date fails/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Go to Trip 2/ }));
    expect(onJumpToTrip).toHaveBeenCalledWith('b');
  });

  it('omits the failure box for a passing date', () => {
    render(<DayDetail view={{ ...view, why: null, blamedTrips: [] }} onJumpToTrip={vi.fn()} />);
    expect(screen.queryByText(/Why this date fails/)).toBeNull();
  });
});
