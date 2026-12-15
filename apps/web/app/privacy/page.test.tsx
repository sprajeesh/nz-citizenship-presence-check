import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PrivacyPage from './page';

describe('privacy page', () => {
  it('covers what is collected, where it is kept, who gets it, and removal', () => {
    render(<PrivacyPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    for (const heading of [
      'What it collects',
      'Why it needs them',
      'Is it optional?',
      'Where your dates are kept',
      'Who receives them',
      'Removing your information',
      'Limits of these protections',
    ]) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    }
  });

  it('is honest about the page address, local storage and its own limits', () => {
    render(<PrivacyPage />);
    const main = screen.getByRole('main');
    expect(main).toHaveTextContent(/after the # in the web address/);
    expect(main).toHaveTextContent(/Remember on this device/);
    expect(main).toHaveTextContent(/not encrypted/);
    expect(main).toHaveTextContent(/not a legal assessment/);
    expect(main).not.toHaveTextContent(/never leaves your device/i);
  });

  it('links to the Privacy Commissioner as an external site', () => {
    render(<PrivacyPage />);
    const link = screen.getByRole('link', { name: /Office of the Privacy Commissioner/ });
    expect(link).toHaveAttribute('href', 'https://www.privacy.org.nz/');
    expect(link).toHaveAttribute('target', '_blank');
  });
});
