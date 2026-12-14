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

  it("marks only its own chevron to rotate, not a nested disclosure's", () => {
    render(
      <Disclosure summary="Outer" open>
        <Disclosure summary="Inner" variant="nested">
          Body
        </Disclosure>
      </Disclosure>,
    );
    const outer = screen.getByText('Outer').closest('details');
    const inner = screen.getByText('Inner').closest('details');
    // The rotation rule is a direct-child selector from each <details>, so a closed inner
    // disclosure has no matching open ancestor path to its own chevron.
    expect(outer?.className).toContain('[&[open]>summary>[data-chevron]]:rotate-180');
    expect(inner).not.toHaveAttribute('open');
    expect(inner?.querySelectorAll(':scope > summary > [data-chevron]')).toHaveLength(1);
    expect(outer?.querySelectorAll(':scope > summary > [data-chevron]')).toHaveLength(1);
  });
});
