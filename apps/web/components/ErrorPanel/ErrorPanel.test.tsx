import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ErrorPanel } from './ErrorPanel';

describe('ErrorPanel', () => {
  it('announces the problem and shows the recovery actions', () => {
    render(
      <ErrorPanel title="Oops" actions={<button>Try again</button>}>
        Something failed.
      </ErrorPanel>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Oops');
    expect(screen.getByText('Something failed.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
