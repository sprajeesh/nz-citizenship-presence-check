import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Callout } from './Callout';

describe('Callout', () => {
  it('renders its message and only announces when asked to', () => {
    const { rerender } = render(<Callout>Check this</Callout>);
    expect(screen.getByText('Check this')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    rerender(
      <Callout tone="bad" alert id="x">
        Broken
      </Callout>,
    );
    expect(screen.getByRole('alert')).toHaveAttribute('id', 'x');
  });
});
