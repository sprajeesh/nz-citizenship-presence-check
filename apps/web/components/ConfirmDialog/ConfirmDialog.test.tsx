import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useModalDialog } from '@/containers/DialogContainer/useModalDialog';
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

function Wrapped({ open, ...props }: Omit<ConfirmDialogProps, 'dialog'> & { open: boolean }) {
  const dialog = useModalDialog(open, props.onCancel);
  return <ConfirmDialog dialog={dialog} {...props} />;
}

const setup = (open = true) => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <Wrapped
      open={open}
      title="Clear it?"
      description="Cannot be undone."
      confirmLabel="Yes, clear"
      confirmHint="Clears it"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  );
  return { onConfirm, onCancel };
};

describe('ConfirmDialog', () => {
  it('is a named dialog with a description', () => {
    setup();
    expect(screen.getByRole('dialog', { name: 'Clear it?' })).toBeInTheDocument();
    expect(screen.getByText('Cannot be undone.')).toBeInTheDocument();
  });

  it('confirms and cancels through separate buttons', async () => {
    const { onConfirm, onCancel } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Yes, clear' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('is hidden while closed', () => {
    setup(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
