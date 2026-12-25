import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { formatVersion } from '@/lib/version';
import { ApplicationHeader } from './ApplicationHeader';

describe('ApplicationHeader', () => {
  it('shows the title and subtitle as a banner with no actions', () => {
    render(<ApplicationHeader />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /^Kiwi Citizen Planner NZ citizenship by grant/,
      }),
    ).toBeVisible();
    expect(screen.getByText(/check your presence days/)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('hides the logo from assistive tech and the header from print', () => {
    const { container } = render(<ApplicationHeader />);
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
    expect(screen.getByRole('banner').className).toContain('print:hidden');
  });

  it('hides the site links below the sm breakpoint', () => {
    render(<ApplicationHeader />);
    expect(screen.getByRole('navigation', { name: 'Site' })).toHaveClass('hidden', 'sm:block');
  });

  it('shows the version beside the title in both variants', () => {
    const { unmount } = render(<ApplicationHeader />);
    expect(screen.getByText(formatVersion())).toBeInTheDocument();
    unmount();
    render(<ApplicationHeader variant="page" />);
    expect(screen.getByText(formatVersion())).toBeInTheDocument();
  });
});
