import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState, GOVT_NZ_ELIGIBILITY_CHECK_URL } from './EmptyState';

describe('EmptyState', () => {
  it('explains the rule', () => {
    render(<EmptyState />);
    expect(screen.getByText(/240 days in each of the 5 years/)).toBeInTheDocument();
    expect(screen.getByText(/1,350 days in total/)).toBeInTheDocument();
  });

  it('links to the official page safely', () => {
    render(<EmptyState />);
    const link = screen.getByRole('link', { name: /Official DIA eligibility check/ });
    expect(link).toHaveAttribute('href', GOVT_NZ_ELIGIBILITY_CHECK_URL);
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });
});
