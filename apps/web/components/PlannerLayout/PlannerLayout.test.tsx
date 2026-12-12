import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlannerLayout } from './PlannerLayout';

describe('PlannerLayout', () => {
  it('puts inputs and results in their own columns under one h1', () => {
    render(<PlannerLayout inputs={<p>in</p>} results={<p>out</p>} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Kiwi Citizen Planner' }),
    ).toBeInTheDocument();
    expect(within(screen.getByTestId('inputs-column')).getByText('in')).toBeInTheDocument();
    expect(within(screen.getByTestId('results-column')).getByText('out')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });

  it('keeps summary actions out of the header', () => {
    render(<PlannerLayout inputs={<p>in</p>} results={<p>out</p>} />);
    expect(within(screen.getByRole('banner')).queryByRole('button')).toBeNull();
  });

  it('hides the chrome and inputs when printing', () => {
    render(<PlannerLayout inputs={<p>in</p>} results={<p>out</p>} />);
    expect(screen.getByRole('banner').className).toContain('print:hidden');
    expect(screen.getByTestId('inputs-column').className).toContain('print:hidden');
    expect(screen.getByTestId('results-column').className).not.toContain('print:hidden');
  });
});
