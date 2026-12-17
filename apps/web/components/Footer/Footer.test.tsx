import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { formatVersion } from '@/lib/version';
import { Footer } from './Footer';

describe('Footer', () => {
  it('carries the disclaimer', () => {
    render(<Footer />);
    const note = screen.getByRole('contentinfo');
    expect(note).toHaveTextContent(
      'not an official government service, legal advice or an official assessment',
    );
    expect(note).toHaveTextContent('Double-check it in the official NZ presence calculator');
    expect(note).toHaveTextContent('citizenship test is planned for late 2027');
    expect(note).toHaveTextContent('Immigration New Zealand');
    expect(note).toHaveTextContent('safety buffer is your own planning aid');
    expect(note).toHaveTextContent('checks physical presence only');
  });

  it('explains how it differs from the official DIA eligibility check', () => {
    render(<Footer />);
    const note = screen.getByRole('contentinfo');
    expect(note).toHaveTextContent("How this differs from DIA's eligibility check.");
    expect(note).toHaveTextContent('official self-check gives an indicator');
    expect(note).toHaveTextContent('separate presence check');
    expect(note).toHaveTextContent('shows a message instead of a date');
    expect(note).toHaveTextContent('This planner works forward');
    expect(screen.getByRole('link', { name: /Official DIA eligibility check/ })).toHaveAttribute(
      'href',
      'https://www.govt.nz/check-your-eligibility-for-citizenship/',
    );
  });

  it('shows the app version', () => {
    render(<Footer />);
    expect(screen.getByText(formatVersion())).toBeInTheDocument();
  });

  it('points to the privacy page and marks official links as external', () => {
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('the Privacy page explains');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
    for (const name of [
      'Official DIA eligibility check',
      'Official guidance on govt.nz',
      'Applying for citizenship by grant',
      'Immigration New Zealand',
    ]) {
      const link = screen.getAllByRole('link', { name: new RegExp(name) }).at(-1)!;
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
      expect(link.getAttribute('href')).toMatch(
        /^https:\/\/www\.(govt\.nz|immigration\.govt\.nz)\//,
      );
    }
  });
});
