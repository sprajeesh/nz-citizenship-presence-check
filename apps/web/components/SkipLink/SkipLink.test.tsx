import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SkipLink } from './SkipLink';

describe('SkipLink', () => {
  it('points at main by default', () => {
    render(<SkipLink />);
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });

  it('hands over to onActivate without following the link', async () => {
    const onActivate = vi.fn();
    render(<SkipLink onActivate={onActivate} />);
    await userEvent.click(screen.getByRole('link', { name: 'Skip to content' }));
    expect(onActivate).toHaveBeenCalledOnce();
  });
});
