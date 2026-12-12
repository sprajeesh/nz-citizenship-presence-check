import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TripDialogContainer } from './TripDialogContainer';

const others = [{ id: 'o', left: '2022-03-12', returned: '2022-05-21', planned: false }];
const initial = { left: '2023-01-01', returned: '2023-01-10', planned: false };

function setup(props: Partial<React.ComponentProps<typeof TripDialogContainer>> = {}) {
  const onSave = vi.fn();
  const onClose = vi.fn();
  render(
    <TripDialogContainer
      open
      mode="edit"
      initial={initial}
      others={others}
      residenceStart="2019-04-05"
      onSave={onSave}
      onClose={onClose}
      {...props}
    />,
  );
  return { onSave, onClose };
}

describe('TripDialog', () => {
  it('prefills, and saves exactly what was entered once', async () => {
    const { onSave } = setup();
    expect(screen.getByLabelText('Departure date')).toHaveValue('01/01/2023');
    fireEvent.submit(screen.getByRole('button', { name: 'Save changes' }));
    fireEvent.submit(screen.getByRole('button', { name: 'Save changes' }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(initial);
  });

  it('does not save an invalid trip and keeps the entered values', async () => {
    const { onSave } = setup({ mode: 'add' });
    fireEvent.change(screen.getByLabelText('Departure date'), { target: { value: '01/04/2022' } });
    fireEvent.change(screen.getByLabelText('Return date'), { target: { value: '02/04/2022' } });
    await userEvent.click(screen.getByRole('button', { name: 'Save trip' }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('12 Mar 2022 to 21 May 2022');
    expect(screen.getByLabelText('Departure date')).toHaveValue('01/04/2022');
  });

  it('warns, without blocking, about a trip before residence began', async () => {
    const { onSave } = setup({
      initial: { left: '2018-01-01', returned: '2018-01-09', planned: false },
    });
    expect(screen.getByText(/ended before your residence visa started/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(onSave).toHaveBeenCalledOnce();
  });

  it('cancels without saving', async () => {
    const { onSave, onClose } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });
});
