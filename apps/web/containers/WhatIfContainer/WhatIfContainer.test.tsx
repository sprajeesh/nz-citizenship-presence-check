import { exampleState } from '@/lib/testState';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { usePlannerState } from '@/containers/PlannerContainer/usePlannerState';
import { WhatIfContainer } from './WhatIfContainer';

afterEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

function Harness() {
  const planner = usePlannerState();
  const planned = planner.state.trips.find((t) => t.planned);
  return (
    <>
      <button onClick={() => planner.actions.replaceState(exampleState())}>load</button>
      <output data-testid="dates">
        {planned ? `${planned.left}|${planned.returned}` : 'none'}
      </output>
      <WhatIfContainer planner={planner} />
    </>
  );
}

describe('WhatIfContainer', () => {
  it('renders nothing without planned trips', () => {
    render(<Harness />);
    expect(screen.queryByRole('slider')).toBeNull();
  });

  it('shifts both dates of the planned trip from its starting point', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'load' }));
    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '10' } });
    expect(screen.getByTestId('dates')).toHaveTextContent('2026-12-05|2027-04-04');
    fireEvent.change(slider, { target: { value: '-3' } });
    // computed from the original dates, not from the previous drag position
    expect(screen.getByTestId('dates')).toHaveTextContent('2026-11-22|2027-03-22');
  });

  it('keeps the new dates after release and recentres the slider', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'load' }));
    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '10' } });
    fireEvent.pointerUp(slider);
    expect(screen.getByRole('slider')).toHaveValue('0');
    expect(screen.getByTestId('dates')).toHaveTextContent('2026-12-05|2027-04-04');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '1' } });
    expect(screen.getByTestId('dates')).toHaveTextContent('2026-12-06|2027-04-05');
  });
});
