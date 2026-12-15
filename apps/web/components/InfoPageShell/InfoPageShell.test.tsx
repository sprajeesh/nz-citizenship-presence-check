import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InfoPageShell } from './InfoPageShell';

describe('InfoPageShell', () => {
  it('renders one h1 and the About, FAQ, Privacy and Contact us links in both header and footer', () => {
    render(
      <InfoPageShell path="/about" title="About" subtitle="Sub">
        <p>Body</p>
      </InfoPageShell>,
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    for (const landmark of [screen.getByRole('banner'), screen.getByRole('contentinfo')]) {
      expect(within(landmark).getByRole('link', { name: 'About' })).toHaveAttribute(
        'href',
        '/about',
      );
      expect(within(landmark).getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '/faq');
      expect(within(landmark).getByRole('link', { name: 'Privacy' })).toHaveAttribute(
        'href',
        '/privacy',
      );
      expect(within(landmark).getByRole('link', { name: 'Contact us' })).toHaveAttribute(
        'href',
        '/contact',
      );
    }
  });
});
