import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { InputsContainer } from './InputsContainer';
import { usePlannerState } from '@/containers/PlannerContainer/usePlannerState';

afterEach(() => {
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
    expect(screen.getByLabelText('Residence visa start date')).toHaveValue('2019-04-05');
    expect(screen.getByTestId('count')).toHaveTextContent('4');
    expect(screen.getByText('70 days')).toBeInTheDocument(); // 12 Mar to 21 May 2022
  });

  it('adds, edits and deletes a trip, validating as the user types', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Add trip' }));
    fireEvent.change(screen.getByLabelText('Trip 1 left'), { target: { value: '2022-02-10' } });
    expect(screen.getByRole('alert')).toHaveTextContent('Enter both dates.');
    fireEvent.change(screen.getByLabelText('Trip 1 returned'), { target: { value: '2022-02-01' } });
    expect(screen.getByRole('alert')).toHaveTextContent('before the departure date');
    fireEvent.change(screen.getByLabelText('Trip 1 returned'), { target: { value: '2022-02-20' } });
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('10 days')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete trip 1' }));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('flags overlapping trips inline', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Load example' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add trip' }));
    fireEvent.change(screen.getByLabelText('Trip 5 left'), { target: { value: '2022-04-01' } });
    fireEvent.change(screen.getByLabelText('Trip 5 returned'), { target: { value: '2022-04-10' } });
    expect(screen.getAllByText('Overlaps another trip.')).toHaveLength(2);
  });

  it('imports pasted trips into the list', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Paste trips' }));
    await userEvent.click(screen.getByLabelText(/One trip per line/));
    await userEvent.paste('12 Mar 2022, 21 May 2022');
    await userEvent.click(screen.getByRole('button', { name: 'Import 1 trip' }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByLabelText('Trip 1 left')).toHaveValue('2022-03-12');
  });

  it('remembers on this device only when asked', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Load example' }));
    expect(localStorage.length).toBe(0);
    await userEvent.click(screen.getByRole('switch', { name: /Remember on this device/ }));
    expect(localStorage.getItem('kcp:state')).not.toBeNull();
  });
});
