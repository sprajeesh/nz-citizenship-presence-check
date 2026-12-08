import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
    expect(screen.getByRole('heading', { name: '12 May 2027' })).toBeInTheDocument();
  });

  it('selecting a failing date explains why', async () => {
    await loaded();
    await userEvent.click(screen.getByRole('button', { name: /^14 June 2027, not eligible/ }));
    expect(screen.getByRole('heading', { name: '14 June 2027' })).toBeInTheDocument();
    expect(screen.getByText(/Why this date fails: period 5 has 239 days/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Go to Trip 2/ })).toBeInTheDocument();
  });

  it('moves the selection with arrow keys', async () => {
    await loaded();
    const cell = screen.getByRole('button', { name: /^12 May 2027/ });
    cell.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('heading', { name: '13 May 2027' })).toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('heading', { name: '20 May 2027' })).toBeInTheDocument();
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
});
