import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextLink } from './TextLink';

describe('TextLink', () => {
  it('renders an internal link without a new tab', () => {
    render(<TextLink href="/faq">FAQ</TextLink>);
    const link = screen.getByRole('link', { name: 'FAQ' });
    expect(link).toHaveAttribute('href', '/faq');
    expect(link).not.toHaveAttribute('target');
  });

  it('opens external links safely in a new tab and says so', () => {
    render(
      <TextLink href="https://example.com" external>
        Guidance
      </TextLink>,
    );
    const link = screen.getByRole('link', { name: /Guidance.*opens in a new tab/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
