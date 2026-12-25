import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PlannerLayout } from './PlannerLayout';

describe('PlannerLayout', () => {
  it('puts inputs and results in their own columns under one h1', () => {
    render(<PlannerLayout inputs={<p>in</p>} results={<p>out</p>} onSkipToContent={() => {}} />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /^Kiwi Citizen Planner NZ citizenship by grant/,
      }),
    ).toBeInTheDocument();
    expect(within(screen.getByTestId('inputs-column')).getByText('in')).toBeInTheDocument();
    expect(within(screen.getByTestId('results-column')).getByText('out')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });

  it('keeps summary actions out of the header', () => {
    render(<PlannerLayout inputs={<p>in</p>} results={<p>out</p>} onSkipToContent={() => {}} />);
    expect(within(screen.getByRole('banner')).queryByRole('button')).toBeNull();
  });

  it('hides the chrome and inputs when printing', () => {
    render(<PlannerLayout inputs={<p>in</p>} results={<p>out</p>} onSkipToContent={() => {}} />);
    expect(screen.getByRole('banner').className).toContain('print:hidden');
    expect(screen.getByTestId('inputs-column').className).toContain('print:hidden');
    expect(screen.getByTestId('results-column').className).not.toContain('print:hidden');
  });

  it('skips to the content without touching the URL hash', async () => {
    window.history.replaceState(null, '', '/#plan');
    const onSkip = vi.fn();
    render(<PlannerLayout inputs={<p>in</p>} results={<p>out</p>} onSkipToContent={onSkip} />);
    await userEvent.click(screen.getByRole('link', { name: 'Skip to content' }));
    expect(onSkip).toHaveBeenCalledOnce();
    expect(window.location.hash).toBe('#plan');
    window.history.replaceState(null, '', '/');
  });
});
