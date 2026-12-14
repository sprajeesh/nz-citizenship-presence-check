import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IconTile } from './IconTile';

describe('IconTile', () => {
  it('is hidden from assistive tech and uses the accent tone by default', () => {
    render(<IconTile>icon</IconTile>);
    const tile = screen.getByText('icon');
    expect(tile).toHaveAttribute('aria-hidden', 'true');
    expect(tile).toHaveClass('bg-surface-2', 'text-accent');
  });

  it('switches to the bad tone', () => {
    render(<IconTile tone="bad">icon</IconTile>);
    expect(screen.getByText('icon')).toHaveClass('bg-bad-bg', 'text-bad');
  });
});
