import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { summarizeTrips } from '@/lib/trips';
import { TripList, type TripListProps } from './TripList';

const trips = [
  { id: 'a', left: '2022-03-12', returned: '2022-05-21', planned: false },
  { id: 'b', left: '2023-02-07', returned: '2023-08-14', planned: true },
];

const setup = (props: Partial<TripListProps> = {}) => {
  const h = { onEditTrip: vi.fn(), onDeleteTrip: vi.fn(), onAddTrip: vi.fn(), onImport: vi.fn() };
  render(
    <TripList
      trips={trips}
      lengths={{ a: 70, b: 188 }}
      issues={{}}
      summary={summarizeTrips(trips)}
      {...h}
      {...props}
    />,
  );
  return h;
};

describe('TripList', () => {
  it('shows an empty state with add and import actions', async () => {
    const { onAddTrip, onImport } = setup({ trips: [], summary: summarizeTrips([]) });
    expect(screen.getByText('No trips yet')).toBeInTheDocument();
    expect(screen.queryByRole('list')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Add your first trip' }));
    await userEvent.click(screen.getByRole('button', { name: 'Import trips' }));
    expect(onAddTrip).toHaveBeenCalledOnce();
    expect(onImport).toHaveBeenCalledOnce();
  });

  it('summarises and renders a row per trip with length and error', () => {
    setup({ issues: { b: 'Overlaps another trip.' } });
    expect(screen.getByText('2 trips · 258 days away · 1 planned')).toBeInTheDocument();
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]!).getByText('70 days')).toBeInTheDocument();
    expect(within(rows[1]!).getByRole('alert')).toBeInTheDocument();
  });

  it('routes row events with the trip id', async () => {
    const { onDeleteTrip, onEditTrip, onAddTrip, onImport } = setup();
    await userEvent.click(screen.getByRole('button', { name: /Delete trip 7 Feb 2023/ }));
    expect(onDeleteTrip).toHaveBeenCalledWith('b');
    await userEvent.click(screen.getByRole('button', { name: /Edit trip 12 Mar 2022/ }));
    expect(onEditTrip).toHaveBeenCalledWith('a');
    await userEvent.click(screen.getByRole('button', { name: 'Add trip' }));
    await userEvent.click(screen.getByRole('button', { name: 'Import trips' }));
    expect(onAddTrip).toHaveBeenCalledOnce();
    expect(onImport).toHaveBeenCalledOnce();
  });

  it('can disable adding', () => {
    setup({ disableAdd: true });
    expect(screen.getByRole('button', { name: 'Add trip' })).toBeDisabled();
  });
});
