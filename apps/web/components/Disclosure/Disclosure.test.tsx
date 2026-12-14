import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Disclosure } from './Disclosure';

describe('Disclosure', () => {
  it('is closed until its summary is clicked', async () => {
    render(
      <Disclosure summary="More" description="Extra detail">
        Hidden text
      </Disclosure>,
    );
    const details = screen.getByText('More').closest('details');
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByText('Extra detail')).toBeInTheDocument();
    await userEvent.click(screen.getByText('More'));
    expect(details).toHaveAttribute('open');
  });

  it('can start open', () => {
    render(
      <Disclosure summary="More" open variant="nested">
        Shown
      </Disclosure>,
    );
    expect(screen.getByText('More').closest('details')).toHaveAttribute('open');
  });
});
