import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlannerLayout } from './PlannerLayout';

describe('PlannerLayout', () => {
  it('puts inputs and results in their own columns under one h1', () => {
    render(
      <PlannerLayout inputs={<p>in</p>} results={<p>out</p>} actions={<button>Reset</button>} />,
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Kiwi Citizen Planner' }),
    ).toBeInTheDocument();
    expect(within(screen.getByTestId('inputs-column')).getByText('in')).toBeInTheDocument();
    expect(within(screen.getByTestId('results-column')).getByText('out')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
  });
});
