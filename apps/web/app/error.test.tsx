import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import GlobalError from './global-error';
import PageError from './error';

describe('error pages', () => {
  it('page error offers a retry and never shows the error text', async () => {
    const retry = vi.fn();
    render(<PageError error={new Error('private 2019-04-05')} retry={retry} />);
    expect(screen.queryByText(/private/)).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('page error can clear saved data', async () => {
    localStorage.setItem('kcp:remember', '1');
    localStorage.setItem('kcp:state', 'x');
    render(<PageError error={new Error('x')} retry={() => {}} />);
    // jsdom cannot navigate; the data is cleared before the navigation is attempted.
    await userEvent.click(screen.getByRole('button', { name: /Clear saved data/ }));
    expect(localStorage.length).toBe(0);
  });

  it('global error renders its own document and a retry', () => {
    const retry = vi.fn();
    render(<GlobalError error={new Error('x')} retry={retry} />);
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
  });
});
