import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InputsContainer } from './InputsContainer';
import { usePlannerState } from '@/containers/PlannerContainer/usePlannerState';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

function Harness() {
  const planner = usePlannerState();
  return (
    <>
      <InputsContainer planner={planner} />
      <output data-testid="count">{planner.state.trips.length}</output>
    </>
  );
}

describe('InputsContainer', () => {
  it('loads the example into the form with trip lengths', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Load example' }));
    expect(screen.getByLabelText('Residence visa start date')).toHaveValue('05/04/2019');
    expect(screen.getByTestId('count')).toHaveTextContent('4');
    expect(screen.getByText('70 days')).toBeInTheDocument(); // 12 Mar to 21 May 2022
    expect(screen.getByText(/4 trips · \d+ days away · 1 planned/)).toBeInTheDocument();
  });

  it('adds a trip through the dialog, validating before it saves', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Add your first trip' }));
    const dialog = screen.getByRole('dialog', { name: 'Add a trip' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save trip' }));
    expect(within(dialog).getByText('Enter the departure date.')).toBeInTheDocument();
    expect(within(dialog).getByText('Enter the return date.')).toBeInTheDocument();
    expect(screen.getByTestId('count')).toHaveTextContent('0');

    fireEvent.change(within(dialog).getByLabelText('Departure date'), {
      target: { value: '10/02/2022' },
    });
    fireEvent.change(within(dialog).getByLabelText('Return date'), {
      target: { value: '01/02/2022' },
    });
    expect(within(dialog).getByText(/cannot be before the departure date/)).toBeInTheDocument();
    // Entered values survive the error.
    expect(within(dialog).getByLabelText('Departure date')).toHaveValue('10/02/2022');

    fireEvent.change(within(dialog).getByLabelText('Return date'), {
      target: { value: '20/02/2022' },
    });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save trip' }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByText('10 days')).toBeInTheDocument();
    expect(screen.getByText(/Trip added: 10 Feb 2022 to 20 Feb 2022/)).toBeInTheDocument();
  });

  it('blocks overlapping and duplicate trips and names the conflict', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Load example' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add trip' }));
    const dialog = screen.getByRole('dialog', { name: 'Add a trip' });
    fireEvent.change(within(dialog).getByLabelText('Departure date'), {
      target: { value: '01/04/2022' },
    });
    fireEvent.change(within(dialog).getByLabelText('Return date'), {
      target: { value: '10/04/2022' },
    });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save trip' }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'overlap your trip from 12 Mar 2022 to 21 May 2022',
    );
    expect(screen.getByTestId('count')).toHaveTextContent('4');

    fireEvent.change(within(dialog).getByLabelText('Departure date'), {
      target: { value: '12/03/2022' },
    });
    fireEvent.change(within(dialog).getByLabelText('Return date'), {
      target: { value: '21/05/2022' },
    });
    expect(within(dialog).getByRole('alert')).toHaveTextContent('already have this trip');
  });

  it('edits the chosen trip with its values prefilled', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Load example' }));
    await userEvent.click(screen.getByRole('button', { name: /Edit trip 12 Mar 2022/ }));
    const dialog = screen.getByRole('dialog', { name: 'Edit trip' });
    expect(within(dialog).getByLabelText('Departure date')).toHaveValue('12/03/2022');
    fireEvent.change(within(dialog).getByLabelText('Return date'), {
      target: { value: '31/05/2022' },
    });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(screen.getByTestId('count')).toHaveTextContent('4');
    expect(screen.getByText('80 days')).toBeInTheDocument();
  });

  it('deletes only the confirmed trip', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Load example' }));
    await userEvent.click(screen.getByRole('button', { name: /Delete trip 12 Mar 2022/ }));
    const dialog = screen.getByRole('dialog', { name: 'Delete this trip?' });
    expect(dialog).toHaveTextContent('12 Mar 2022 to 21 May 2022');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.getByTestId('count')).toHaveTextContent('4');
    await userEvent.click(screen.getByRole('button', { name: /Delete trip 12 Mar 2022/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete trip' }));
    expect(screen.getByTestId('count')).toHaveTextContent('3');
    expect(screen.queryByText('70 days')).toBeNull();
    expect(screen.getByText(/Trip deleted: 12 Mar 2022/)).toBeInTheDocument();
  });

  it('imports pasted trips into the list', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Import trips' }));
    await userEvent.click(screen.getByLabelText('Paste your trips'));
    await userEvent.paste('12 Mar 2022, 21 May 2022');
    await userEvent.click(screen.getByRole('button', { name: 'Import 1 trip' }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByRole('listitem')).toHaveTextContent('12 Mar 2022');
    expect(screen.getByText('Imported 1 trip.')).toBeInTheDocument();
  });

  it('remembers on this device only when asked', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Load example' }));
    expect(localStorage.length).toBe(0);
    await userEvent.click(screen.getByRole('switch', { name: /Remember on this device/ }));
    expect(localStorage.getItem('kcp:state')).not.toBeNull();
  });

  it('explains unreadable saved data and lets the user dismiss the message', async () => {
    localStorage.setItem('kcp:remember', '1');
    localStorage.setItem('kcp:state', '{broken');
    render(<Harness />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not be read/);
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('says so when the browser has no room to remember', async () => {
    render(<Harness />);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await userEvent.click(screen.getByRole('switch', { name: /Remember on this device/ }));
    expect(screen.getByRole('alert')).toHaveTextContent(/no space left/);
    expect(screen.getByRole('switch', { name: /Remember on this device/ })).not.toBeChecked();
  });
});
