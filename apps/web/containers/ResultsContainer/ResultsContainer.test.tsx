import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfirmationsContainer } from '@/containers/ConfirmationsContainer/ConfirmationsContainer';
import { ResultsContainer } from './ResultsContainer';
import { usePlannerState } from '@/containers/PlannerContainer/usePlannerState';

const TODAY = '2026-12-08';

afterEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

function Harness() {
  const planner = usePlannerState();
  return (
    <>
      <button onClick={planner.actions.loadExample}>load</button>
      <ConfirmationsContainer planner={planner} />
      <ResultsContainer planner={planner} today={TODAY} />
    </>
  );
}

const loaded = async () => {
  render(<Harness />);
  await userEvent.click(screen.getByRole('button', { name: 'load' }));
};

describe('ResultsContainer', () => {
  it('explains the rule and offers the example before any data', async () => {
    render(<Harness />);
    expect(screen.getByText(/240 days in each of the 5 years/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Load example' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'You can apply from 10 Apr to 13 Jun 2027',
    );
  });

  it('shows the example verdict, a starred best date and its detail', async () => {
    await loaded();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Safest date: 12 May (6 days to spare, centred in the window).',
    );
    const best = screen.getByRole('button', {
      name: /12 May 2027, eligible, 6 days to spare, best date/,
    });
    expect(best).toHaveAttribute('aria-pressed', 'true');
    const line = screen.getByText(/12 May 2027:/).closest('p')!;
    expect(line).toHaveTextContent('12 May 2027: Eligible, 6 days to spare.');
    // The breakdown is on the earliest date, so do not claim it shows this one.
    expect(line).toHaveTextContent('Choose "Selected date"');
    expect(line).not.toHaveTextContent('Shown in the five-year breakdown');
    await userEvent.click(screen.getByRole('button', { name: 'Selected date' }));
    expect(line).toHaveTextContent('Shown in the five-year breakdown above.');
  });

  it('selecting a failing date explains why', async () => {
    await loaded();
    await userEvent.click(screen.getByRole('button', { name: /^14 June 2027, not eligible/ }));
    expect(screen.getByRole('button', { name: 'Selected date' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText(/Not met: year 5 is 1 day short of 240/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Go to Trip 2/ })).toBeInTheDocument();
  });

  it('moves the selection with arrow keys', async () => {
    await loaded();
    const cell = screen.getByRole('button', { name: /^12 May 2027/ });
    cell.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText(/13 May 2027:/)).toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByText(/20 May 2027:/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^20 May 2027/ })).toHaveFocus();
  });

  it('copies the summary to the clipboard', async () => {
    const user = userEvent.setup(); // installs a clipboard stub we can read back
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'load' }));
    await user.click(screen.getByRole('button', { name: 'Copy summary' }));
    expect(await navigator.clipboard.readText()).toContain(
      'You can apply from 10 Apr to 13 Jun 2027',
    );
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it('draws the five-year timeline for the selected date', async () => {
    await loaded();
    await userEvent.click(screen.getByRole('button', { name: 'Selected date' }));
    expect(
      screen.getByRole('img', { name: /^Five years to 12 May 2027: 4 absences/ }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^14 June 2027/ }));
    expect(screen.getByRole('img', { name: /^Five years to 14 June 2027/ })).toBeInTheDocument();
  });

  it('dragging the planned trip moves the window', async () => {
    await loaded();
    const slider = screen.getByRole('slider', { name: /^Trip 4/ });
    fireEvent.change(slider, { target: { value: '20' } });
    expect(screen.getByRole('status')).not.toHaveTextContent('10 Apr to 13 Jun 2027');
    fireEvent.change(slider, { target: { value: '0' } });
    expect(screen.getByRole('status')).toHaveTextContent('10 Apr to 13 Jun 2027');
  });

  it('includes a print-only summary of the same result', async () => {
    await loaded();
    const doc = screen.getByLabelText('Printable summary', { selector: 'article' });
    expect(doc).toHaveTextContent('You can apply from 10 Apr to 13 Jun 2027');
    expect(doc).toHaveTextContent('Days in New Zealand if you apply on 12 May 2027');
  });

  it('marks the 28-day abroad stretch as unavailable', async () => {
    await loaded();
    const abroad = screen.getByRole('button', {
      name: /^15 January 2027, unavailable, you would be abroad/,
    });
    expect(within(abroad).getByText('15')).toBeInTheDocument();
    expect(abroad).toHaveAttribute('data-status', 'unavailable');
  });

  it('leads with the earliest potential date and the five-period breakdown', async () => {
    await loaded();
    const card = screen.getByRole('region', { name: 'Presence assessment' });
    expect(within(card).getByText('10 April 2027')).toBeInTheDocument();
    expect(within(card).getByText('Not yet meeting the requirements')).toBeInTheDocument();
    expect(
      within(card).getByText(/other requirements, such as good character/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Each period is a rolling/)).toHaveTextContent(
      'Counted to 10 April 2027',
    );
    expect(screen.getByText(/246 \/ 240 days · Passed/)).toBeInTheDocument();
  });

  it('switches the breakdown to the earliest date', async () => {
    await loaded();
    await userEvent.click(screen.getByRole('button', { name: 'Earliest date' }));
    expect(screen.getByText('All five annual requirements are met.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(screen.getByText('1 of 5 annual requirements not met.')).toBeInTheDocument();
  });

  it('keeps summary actions inside the results and confirms before clearing', async () => {
    await loaded();
    const group = screen.getByRole('group', { name: 'Summary actions' });
    await userEvent.click(within(group).getByRole('button', { name: 'Reset and clear data' }));
    expect(screen.getByText('Reset and clear all data?')).toBeInTheDocument();
  });

  it('asks for the residence date before showing anything', () => {
    render(<Harness />);
    expect(screen.getByText(/Still needed:/)).toBeInTheDocument();
    expect(screen.queryByText('Presence assessment')).toBeNull();
  });

  it('a what-if trip does not change the recorded verdict', async () => {
    await loaded();
    fireEvent.change(screen.getByLabelText('Hypothetical departure date'), {
      target: { value: '2027-01-01' },
    });
    fireEvent.change(screen.getByLabelText('Hypothetical return date'), {
      target: { value: '2027-08-01' },
    });
    expect(screen.getByText(/Hypothetical result, not your recorded/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('10 Apr to 13 Jun 2027');
  });

  it('explains the calculation on demand', async () => {
    await loaded();
    expect(screen.getByText('How is this calculated?')).toBeInTheDocument();
  });
});
