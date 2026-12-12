import { fireEvent, render, screen } from '@testing-library/react';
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

describe('Dialog closing', () => {
  it('reports a user-driven close once (Escape fires a close event while open)', () => {
    const onClose = setup(true);
    screen.getByRole('dialog').dispatchEvent(new Event('close'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('does not report a close the parent caused', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Dialog open onClose={onClose} labelledBy="t">
        <h2 id="t">Title</h2>
      </Dialog>,
    );
    const el = document.querySelector('dialog')!;
    rerender(
      <Dialog open={false} onClose={onClose} labelledBy="t">
        <h2 id="t">Title</h2>
      </Dialog>,
    );
    el.dispatchEvent(new Event('close'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('ignores a press that started inside the dialog', async () => {
    const onClose = setup(true);
    const dialog = screen.getByRole('dialog');
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Inside' }));
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
