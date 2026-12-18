import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlannerContainer } from './PlannerContainer';
import { seedPlan } from '@/lib/testState';

vi.mock('@/lib/analysis', async (orig) => ({
  ...(await orig<typeof import('@/lib/analysis')>()),
  analyze: () => {
    throw new Error('boom with 2019-04-05');
  },
}));

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('PlannerContainer when the calculation fails unexpectedly', () => {
  it('keeps the inputs, explains, hides the error and offers a reset', async () => {
    seedPlan();
    render(<PlannerContainer today="2026-12-08" />);
    // Loading the example makes the results try to calculate, which now throws.
    expect(await screen.findByText('The results could not be shown')).toBeInTheDocument();
    expect(screen.queryByText(/boom/)).toBeNull();
    // The user's valid data is still in the form.
    expect(screen.getByLabelText('Residence visa start date')).toHaveValue('05/04/2019');
    await userEvent.click(screen.getAllByRole('button', { name: 'Reset and clear data' })[0]!);
    await userEvent.click(screen.getByRole('button', { name: 'Clear all data' }));
    expect(screen.getByLabelText('Residence visa start date')).toHaveValue('');
  });

  it('still shows the explainer under the error panel', async () => {
    seedPlan();
    render(<PlannerContainer today="2026-12-08" about={<p>About the rule</p>} />);
    expect(await screen.findByText('The results could not be shown')).toBeInTheDocument();
    expect(screen.getByText('About the rule')).toBeInTheDocument();
  });
});
