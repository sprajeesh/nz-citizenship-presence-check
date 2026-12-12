import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from '@/components/Dialog/Dialog';
import { useModalDialog } from './useModalDialog';

function Harness({ open, onClose }: { open: boolean; onClose: () => void }) {
  const bindings = useModalDialog(open, onClose);
  return (
    <Dialog bindings={bindings} labelledBy="t">
      <h2 id="t">Title</h2>
      <button>Inside</button>
    </Dialog>
  );
}

const setup = (open: boolean, onClose = vi.fn()) => {
  render(<Harness open={open} onClose={onClose} />);
  return onClose;
};

describe('useModalDialog', () => {
  it('opens a named dialog and keeps it hidden while closed', () => {
    setup(true);
    expect(screen.getByRole('dialog', { name: 'Title' })).toBeInTheDocument();
  });

  it('is hidden when closed', () => {
    setup(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens and closes as `open` changes', () => {
    const { rerender } = render(<Harness open={false} onClose={() => {}} />);
    rerender(<Harness open onClose={() => {}} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    rerender(<Harness open={false} onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('reports a user-driven close once (Escape fires a close event while open)', () => {
    const onClose = setup(true);
    screen.getByRole('dialog').dispatchEvent(new Event('close'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('does not report a close the parent caused', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Harness open onClose={onClose} />);
    const el = document.querySelector('dialog')!;
    rerender(<Harness open={false} onClose={onClose} />);
    el.dispatchEvent(new Event('close'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('asks to close on a backdrop click but not on content clicks', async () => {
    const onClose = setup(true);
    await userEvent.click(screen.getByRole('button', { name: 'Inside' }));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('dialog', { hidden: true }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('ignores a press that started inside the dialog', () => {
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
