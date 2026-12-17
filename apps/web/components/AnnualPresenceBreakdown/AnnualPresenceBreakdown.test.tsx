import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { analyze } from '@/lib/analysis';
import { buildDashboard } from '@/lib/dashboard';
import { exampleState } from '@/lib/testState';
import { AnnualPresenceBreakdown } from './AnnualPresenceBreakdown';

const state = exampleState();
const dash = buildDashboard(state, analyze(state, '2026-12-08')!);

describe('AnnualPresenceBreakdown', () => {
  it('lists five periods with values, requirement and status in words', () => {
    render(
      <AnnualPresenceBreakdown
        breakdown={dash.today}
        basis="today"
        available={['earliest', 'today']}
        onBasisChange={() => {}}
      />,
    );
    const list = screen.getByRole('list', { name: 'Presence by 12-month period' });
    expect(list.children).toHaveLength(5);
    expect(screen.getByText(/178 \/ 240 days · 62 days short/)).toBeInTheDocument();
    expect(screen.getByText(/353 \/ 240 days · Passed/)).toBeInTheDocument();
    expect(screen.getByText('1 of 5 annual requirements not met.')).toBeInTheDocument();
  });

  it('expands a period to show trips, days and why it fails', async () => {
    render(
      <AnnualPresenceBreakdown
        breakdown={dash.today}
        basis="today"
        available={['earliest', 'today']}
        onBasisChange={() => {}}
      />,
    );
    await userEvent.click(screen.getByText('Details for year 4'));
    expect(
      screen.getByText(/Fails: 178 days is 62 days below the 240 required/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Trip 2: 7 Feb 2023 to 14 Aug 2023: 187 days counted outside/),
    ).toBeInTheDocument();
  });

  it('switches between today and the earliest date', async () => {
    const onBasisChange = vi.fn();
    render(
      <AnnualPresenceBreakdown
        breakdown={dash.atEarliest!}
        basis="earliest"
        available={['earliest', 'today']}
        onBasisChange={onBasisChange}
      />,
    );
    expect(screen.getByRole('button', { name: 'Earliest date' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(onBasisChange).toHaveBeenCalledWith('today');
    expect(screen.getByText('All five annual requirements are met.')).toBeInTheDocument();
  });

  it('hides the switch when there is no earliest date', () => {
    render(
      <AnnualPresenceBreakdown
        breakdown={dash.today}
        basis="today"
        available={['today']}
        onBasisChange={() => {}}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Earliest date' })).toBeNull();
  });

  it('offers a selected date, with trips to jump to and a timeline', async () => {
    const onJumpToTrip = vi.fn();
    const failing = analyze(state, '2026-12-08')!.results.find((r) => r.date === '2027-06-14')!;
    const { buildBreakdown } = await import('@/lib/dashboard');
    const { buildTimeline } = await import('@/lib/timeline');
    const { buildDayDetail } = await import('@/lib/dayDetail');
    const input = analyze(state, '2026-12-08')!.input;
    render(
      <AnnualPresenceBreakdown
        breakdown={buildBreakdown(failing, input, state.trips)}
        basis="selected"
        available={['earliest', 'today', 'selected']}
        onBasisChange={() => {}}
        blamedTrips={buildDayDetail(failing, state.trips).blamedTrips}
        onJumpToTrip={onJumpToTrip}
        timeline={buildTimeline(input, failing.date)}
      />,
    );
    expect(screen.getByRole('button', { name: 'Selected date' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText(/Not met: year 5 is 1 day short/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Go to Trip 2/ }));
    expect(onJumpToTrip).toHaveBeenCalledWith('b');
    expect(screen.getByRole('img', { name: /Five years to 14 June 2027/ })).toBeInTheDocument();
  });
});
