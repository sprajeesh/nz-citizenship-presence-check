import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { analyze } from '@/lib/analysis';
import { buildPresenceMonth, describeTrip } from '@/lib/presenceCalendar';
import { exampleState } from '@/lib/testState';
import { PresenceCalendar } from './PresenceCalendar';

const input = analyze(exampleState(), '2026-12-08')!.input;
const month = buildPresenceMonth(input, '2022-03', { application: null, today: '2026-12-08' });

const setup = (over: Partial<Parameters<typeof PresenceCalendar>[0]> = {}) => {
  const onMove = vi.fn();
  const onSelectTrip = vi.fn();
  const props = {
    month,
    canPrev: true,
    canNext: true,
    onMove,
    selectedTripId: null,
    onSelectTrip,
    trip: null,
    applicationDate: '2027-04-10',
    ...over,
  };
  render(<PresenceCalendar {...props} />);
  return { onMove, onSelectTrip };
};

describe('PresenceCalendar', () => {
  it('has a legend and a captioned table with weekday headers', () => {
    setup();
    expect(screen.getByRole('list', { name: 'Calendar legend' })).toHaveTextContent(
      'Outside New Zealand',
    );
    expect(screen.getByRole('table', { name: /March 2022/ })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader')).toHaveLength(7);
  });
  it('describes days in words, including departure', () => {
    setup();
    expect(
      screen.getByRole('button', { name: '12 March 2022, in New Zealand, departure day' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '13 March 2022, outside New Zealand' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1 March 2022, in New Zealand')).toBeInTheDocument();
  });
  it('navigates by month and year, and disables at the ends', async () => {
    const p = setup({ canNext: false });
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous year' }));
    expect(p.onMove.mock.calls).toEqual([[-1], [-12]]);
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  });
  it('selects a trip day and shows its details', async () => {
    const p = setup();
    await userEvent.click(screen.getByRole('button', { name: /^15 March 2022/ }));
    expect(p.onSelectTrip).toHaveBeenCalledWith('a');
    expect(screen.getByText(/Select a day inside a trip/)).toBeInTheDocument();
  });
  it('shows the selected trip', () => {
    setup({ selectedTripId: 'a', trip: describeTrip(input, 'a') });
    expect(screen.getByText('Trip: 70 days')).toBeInTheDocument();
    expect(screen.getByText(/Departed 12 March 2022, returned 21 May 2022/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^15 March 2022/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
