import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlannerContainer } from './PlannerContainer';

afterEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('PlannerContainer', () => {
  it('starts with the empty state', () => {
    render(<PlannerContainer today="2026-12-08" />);
    expect(screen.getByText(/240 days in each of the 5 years/)).toBeInTheDocument();
  });

  it('loading the example shows the 10 Apr to 13 Jun 2027 window', async () => {
    render(<PlannerContainer today="2026-12-08" />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Load example' })[0]!);
    expect(screen.getByRole('status')).toHaveTextContent(
      'You can apply from 10 Apr to 13 Jun 2027. Safest date: 12 May (6 days to spare, centred in the window).',
    );
  });

  it('editing a trip recalculates the verdict (what-if)', async () => {
    render(<PlannerContainer today="2026-12-08" />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Load example' })[0]!);
    expect(screen.getByRole('status')).toHaveTextContent('6 days to spare');
    fireEvent.change(screen.getByLabelText('Trip 4 returned'), { target: { value: '2027-03-24' } });
    expect(screen.getByRole('status')).toHaveTextContent('7 days to spare');
    fireEvent.change(screen.getByLabelText('Trip 4 returned'), { target: { value: '2027-03-30' } });
    expect(screen.getByRole('status')).toHaveTextContent(/Safest date: .* \(1 day to spare/);
  });

  it('is restored from a shared URL', async () => {
    const first = render(<PlannerContainer today="2026-12-08" />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Load example' })[0]!);
    const hash = window.location.hash;
    first.unmount();
    window.history.replaceState(null, '', `/${hash}`);
    render(<PlannerContainer today="2026-12-08" />);
    expect(screen.getByRole('status')).toHaveTextContent('10 Apr to 13 Jun 2027');
  });

  it('prints via the browser', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(<PlannerContainer today="2026-12-08" />);
    await userEvent.click(screen.getByRole('button', { name: 'Print summary' }));
    expect(print).toHaveBeenCalledOnce();
  });

  it('reset clears everything', async () => {
    render(<PlannerContainer today="2026-12-08" />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Load example' })[0]!);
    await userEvent.click(screen.getByRole('button', { name: 'Reset and clear data' }));
    expect(screen.getByLabelText('Residence visa start date')).toHaveValue('');
    expect(window.location.hash).toBe('');
    expect(screen.getByText(/240 days in each of the 5 years/)).toBeInTheDocument();
  });
});
