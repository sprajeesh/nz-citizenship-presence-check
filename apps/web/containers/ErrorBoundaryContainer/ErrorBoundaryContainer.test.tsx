import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundaryContainer } from './ErrorBoundaryContainer';

let broken = true;
function Flaky() {
  if (broken) throw new Error('secret residence 2019-04-05 details');
  return <p>All good</p>;
}

beforeEach(() => {
  broken = true;
  // React logs caught render errors; keep the test output readable.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe('ErrorBoundaryContainer', () => {
  it('shows the fallback without leaking the error, and can retry', async () => {
    render(
      <ErrorBoundaryContainer fallback={(retry) => <button onClick={retry}>Try again</button>}>
        <Flaky />
      </ErrorBoundaryContainer>,
    );
    expect(screen.queryByText(/secret/)).toBeNull();
    broken = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('renders children when nothing fails', () => {
    broken = false;
    render(
      <ErrorBoundaryContainer fallback={() => <p>fallback</p>}>
        <Flaky />
      </ErrorBoundaryContainer>,
    );
    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('tries again by itself when the reset key changes', () => {
    const ui = (key: number) => (
      <ErrorBoundaryContainer resetKey={key} fallback={() => <p>fallback</p>}>
        <Flaky />
      </ErrorBoundaryContainer>
    );
    const { rerender } = render(ui(1));
    expect(screen.getByText('fallback')).toBeInTheDocument();
    broken = false;
    rerender(ui(1));
    expect(screen.getByText('fallback')).toBeInTheDocument();
    rerender(ui(2));
    expect(screen.getByText('All good')).toBeInTheDocument();
  });
});
