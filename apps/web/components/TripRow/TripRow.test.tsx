import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TripRow } from './TripRow';

const trip = { id: 'a', left: '2022-03-12', returned: '2022-05-21', planned: false };
const setup = (props: Partial<React.ComponentProps<typeof TripRow>> = {}) => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  render(
    <ul>
      <TripRow trip={trip} lengthDays={70} onEdit={onEdit} onDelete={onDelete} {...props} />
    </ul>,
  );
  return { onEdit, onDelete };
};

describe('TripRow', () => {
  it('shows both dates and the trip length', () => {
    setup();
    expect(screen.getByRole('listitem')).toHaveTextContent('12 Mar 2022');
    expect(screen.getByRole('listitem')).toHaveTextContent('21 May 2022');
    expect(screen.getByText('70 days')).toBeInTheDocument();
  });

  it('marks planned trips with text, not only colour', () => {
    setup({ trip: { ...trip, planned: true } });
    expect(screen.getByText('Planned')).toBeInTheDocument();
  });

  it('edits and deletes through buttons named after the trip', async () => {
    const { onEdit, onDelete } = setup();
    await userEvent.click(screen.getByRole('button', { name: /Edit trip 12 Mar 2022 to 21 May/ }));
    expect(onEdit).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: /Delete trip 12 Mar 2022/ }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('announces an inline error and hides the length when unknown', () => {
    setup({ error: 'Overlaps another trip.', lengthDays: null });
    expect(screen.getByRole('alert')).toHaveTextContent('Overlaps another trip.');
    expect(screen.queryByText(/days?$/)).toBeNull();
  });
});
