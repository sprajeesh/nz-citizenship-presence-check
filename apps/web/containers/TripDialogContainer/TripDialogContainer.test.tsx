import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

  it('explains that the residence date is needed, only while it is missing', async () => {
    const { onSave } = setup({ residenceStart: '' });
    expect(screen.getByText(/have not entered your residence visa start date/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(onSave).toHaveBeenCalledOnce();
  });

  it('shows no residence date helper once the date is set', () => {
    setup();
    expect(screen.queryByText(/have not entered your residence visa/)).not.toBeInTheDocument();
  });

  it('cancels without saving', async () => {
    const { onSave, onClose } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe('TripDialog planned toggle', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 5, 10, 12) });
  });
  afterEach(() => vi.useRealTimers());

  const planned = () => screen.getByRole('switch', { name: /Planned trip/ });

  it('is disabled for a past trip and while the return date is blank', () => {
    setup();
    expect(planned()).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Return date'), { target: { value: '' } });
    expect(planned()).toBeDisabled();
  });

  it('is enabled when the trip ends today or later', () => {
    setup({ initial: { left: '2026-06-01', returned: '2026-06-10', planned: false } });
    expect(planned()).toBeEnabled();
  });

  it('switches on by itself when both dates are in the future, and can be switched off', async () => {
    setup({ mode: 'add', initial: { left: '', returned: '', planned: false } });
    fireEvent.change(screen.getByLabelText('Departure date'), { target: { value: '11/06/2026' } });
    fireEvent.change(screen.getByLabelText('Return date'), { target: { value: '20/06/2026' } });
    expect(planned()).toBeChecked();
    await userEvent.click(planned());
    expect(planned()).not.toBeChecked();
  });

  it('uses the current day when a date changes, even if the dialog was open past midnight', () => {
    setup({ mode: 'add', initial: { left: '', returned: '', planned: false } });
    fireEvent.change(screen.getByLabelText('Departure date'), { target: { value: '10/06/2026' } });
    fireEvent.change(screen.getByLabelText('Return date'), { target: { value: '20/06/2026' } });
    expect(planned()).toBeChecked();
    vi.setSystemTime(new Date(2026, 5, 11, 0, 5));
    fireEvent.change(screen.getByLabelText('Return date'), { target: { value: '21/06/2026' } });
    expect(planned()).not.toBeChecked();
  });

  it('stays off for a trip that started in the past but ends later', () => {
    setup({ mode: 'add', initial: { left: '', returned: '', planned: false } });
    fireEvent.change(screen.getByLabelText('Departure date'), { target: { value: '01/06/2026' } });
    fireEvent.change(screen.getByLabelText('Return date'), { target: { value: '20/06/2026' } });
    expect(planned()).not.toBeChecked();
    expect(planned()).toBeEnabled();
  });

  it('switches off when the dates move into the past', () => {
    setup({ initial: { left: '2026-06-11', returned: '2026-07-10', planned: true } });
    expect(planned()).toBeChecked();
    fireEvent.change(screen.getByLabelText('Return date'), { target: { value: '09/06/2026' } });
    expect(planned()).not.toBeChecked();
    expect(planned()).toBeDisabled();
  });

  it('lets a saved past planned trip be switched off, without altering it on open', async () => {
    const { onSave } = setup({
      initial: { left: '2026-01-01', returned: '2026-01-10', planned: true },
    });
    expect(planned()).toBeChecked();
    expect(planned()).toBeEnabled();
    await userEvent.click(planned());
    fireEvent.submit(screen.getByRole('button', { name: 'Save changes' }));
    expect(onSave).toHaveBeenCalledWith({
      left: '2026-01-01',
      returned: '2026-01-10',
      planned: false,
    });
  });
});
