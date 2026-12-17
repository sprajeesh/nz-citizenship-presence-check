import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState, GOVT_NZ_ELIGIBILITY_CHECK_URL } from './EmptyState';

describe('EmptyState', () => {
  it('explains the rule', () => {
    render(<EmptyState onLoadExample={vi.fn()} />);
    expect(screen.getByText(/240 days in each of the 5 years/)).toBeInTheDocument();
    expect(screen.getByText(/1,350 days in total/)).toBeInTheDocument();
  });

  it('links to the official page safely', () => {
    render(<EmptyState onLoadExample={vi.fn()} />);
    const link = screen.getByRole('link', { name: /Official DIA eligibility check/ });
    expect(link).toHaveAttribute('href', GOVT_NZ_ELIGIBILITY_CHECK_URL);
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('offers the example', async () => {
    const onLoadExample = vi.fn();
    render(<EmptyState onLoadExample={onLoadExample} />);
    await userEvent.click(screen.getByRole('button', { name: 'Load example' }));
    expect(onLoadExample).toHaveBeenCalledOnce();
  });
});
