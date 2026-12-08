import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TripList } from './TripList';

const trips = [
  { id: 'a', left: '2022-03-12', returned: '2022-05-21', planned: false },
  { id: 'b', left: '2023-02-07', returned: '2023-08-14', planned: true },
];

describe('TripList', () => {
  it('shows an empty hint with no trips', () => {
    render(
      <TripList
        trips={[]}
        lengths={{}}
        issues={{}}
        onChangeTrip={vi.fn()}
        onDeleteTrip={vi.fn()}
        onAddTrip={vi.fn()}
      />,
    );
    expect(screen.getByText(/No trips yet/)).toBeInTheDocument();
  });

  it('renders a row per trip with its own length and error', () => {
    render(
      <TripList
        trips={trips}
        lengths={{ a: 70, b: 188 }}
        issues={{ b: 'Overlaps another trip.' }}
        onChangeTrip={vi.fn()}
        onDeleteTrip={vi.fn()}
        onAddTrip={vi.fn()}
      />,
    );
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]!).getByText('70 days')).toBeInTheDocument();
    expect(within(rows[1]!).getByRole('alert')).toBeInTheDocument();
  });

  it('routes row events with the trip id', async () => {
    const onDeleteTrip = vi.fn();
    const onAddTrip = vi.fn();
    render(
      <TripList
        trips={trips}
        lengths={{}}
        issues={{}}
        onChangeTrip={vi.fn()}
        onDeleteTrip={onDeleteTrip}
        onAddTrip={onAddTrip}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete trip 2' }));
    expect(onDeleteTrip).toHaveBeenCalledWith('b');
    await userEvent.click(screen.getByRole('button', { name: 'Add trip' }));
    expect(onAddTrip).toHaveBeenCalledOnce();
  });

  it('can disable adding', () => {
    render(
      <TripList
        trips={[]}
        lengths={{}}
        issues={{}}
        onChangeTrip={vi.fn()}
        onDeleteTrip={vi.fn()}
        onAddTrip={vi.fn()}
        disableAdd
      />,
    );
    expect(screen.getByRole('button', { name: 'Add trip' })).toBeDisabled();
  });
});
