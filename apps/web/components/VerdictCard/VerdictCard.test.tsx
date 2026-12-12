import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VerdictCard } from './VerdictCard';

describe('VerdictCard', () => {
  it('states the headline and detail', () => {
    render(<VerdictCard tone="ok" headline="You can apply from 10 Apr." detail="32 days in." />);
    expect(screen.getByRole('status')).toHaveTextContent('You can apply from 10 Apr.');
    expect(screen.getByText('32 days in.')).toBeInTheDocument();
  });

  it.each([
    ['ok', 'Presence met'],
    ['warn', 'Presence met, thin margin'],
    ['bad', 'Presence not met yet'],
  ] as const)('labels the %s tone in words, not just colour', (tone, label) => {
    render(<VerdictCard tone={tone} headline="x" />);
    expect(screen.getByRole('heading', { name: label })).toBeInTheDocument();
  });
});
