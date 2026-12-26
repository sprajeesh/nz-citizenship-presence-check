import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LinkButton } from './LinkButton';

describe('LinkButton', () => {
  it('is a link styled like a button', () => {
    render(
      <LinkButton title="Tip" href="/faq" variant="primary">
        Read the FAQ
      </LinkButton>,
    );
    const link = screen.getByRole('link', { name: 'Read the FAQ' });
    expect(link).toHaveAttribute('href', '/faq');
    expect(link).toHaveClass('bg-accent', 'min-h-control');
  });

  it('opens external destinations in a new tab and says so', () => {
    render(
      <LinkButton title="Tip" href="https://example.com" external>
        Open
      </LinkButton>,
    );
    const link = screen.getByRole('link', { name: /Open.*opens in a new tab/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
