import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { formatVersion } from '@/lib/version';
import { Footer } from './Footer';

describe('Footer', () => {
  it('carries the disclaimer', () => {
    render(<Footer />);
    const note = screen.getByRole('contentinfo');
    expect(note).toHaveTextContent('not legal advice or an official assessment');
    expect(note).toHaveTextContent('double-check it in the official NZ presence calculator');
    expect(note).toHaveTextContent('citizenship test is planned for late 2027');
    expect(note).toHaveTextContent('Immigration New Zealand');
  });

  it('shows the app version', () => {
    render(<Footer />);
    expect(screen.getByText(formatVersion())).toBeInTheDocument();
  });
});
