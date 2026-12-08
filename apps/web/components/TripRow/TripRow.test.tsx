import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TripRow } from './TripRow';

const trip = { id: 'a', left: '2022-03-12', returned: '2022-05-21', planned: false };
const setup = (props: Partial<React.ComponentProps<typeof TripRow>> = {}) => {
  const onChange = vi.fn();
  const onDelete = vi.fn();
  render(
    <ul>
      <TripRow
        trip={trip}
        position={2}
        lengthDays={70}
        onChange={onChange}
        onDelete={onDelete}
        {...props}
      />
    </ul>,
  );
  return { onChange, onDelete };
};

describe('TripRow', () => {
  it('shows both dates and the trip length', () => {
    setup();
    expect(screen.getByLabelText('Trip 2 left')).toHaveValue('2022-03-12');
    expect(screen.getByLabelText('Trip 2 returned')).toHaveValue('2022-05-21');
    expect(screen.getByText('70 days')).toBeInTheDocument();
  });

  it('reports date edits as patches', () => {
    const { onChange } = setup();
    fireEvent.change(screen.getByLabelText('Trip 2 left'), { target: { value: '2022-03-13' } });
    expect(onChange).toHaveBeenCalledWith({ left: '2022-03-13' });
  });

  it('toggles planned and deletes', async () => {
    const { onChange, onDelete } = setup();
    await userEvent.click(screen.getByRole('switch', { name: /Planned/ }));
    expect(onChange).toHaveBeenCalledWith({ planned: true });
    await userEvent.click(screen.getByRole('button', { name: 'Delete trip 2' }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('announces an inline error and hides the length when unknown', () => {
    setup({ error: 'Overlaps another trip.', lengthDays: null });
    expect(screen.getByRole('alert')).toHaveTextContent('Overlaps another trip.');
    expect(screen.queryByText(/days?$/)).toBeNull();
  });
});
