import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './Dialog';

const setup = (open: boolean, onClose = vi.fn()) => {
  render(
    <Dialog open={open} onClose={onClose} labelledBy="t">
      <h2 id="t">Title</h2>
      <button>Inside</button>
    </Dialog>,
  );
  return onClose;
};

describe('Dialog', () => {
  it('is a named dialog while open and absent while closed', () => {
    setup(true);
    expect(screen.getByRole('dialog', { name: 'Title' })).toBeInTheDocument();
  });

  it('is hidden when closed', () => {
    setup(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('asks to close on a backdrop click but not on content clicks', async () => {
    const onClose = setup(true);
    await userEvent.click(screen.getByRole('button', { name: 'Inside' }));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('dialog', { hidden: true }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
