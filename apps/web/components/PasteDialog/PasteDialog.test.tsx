import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ParsedRow } from '@/lib/paste';
import { PasteDialog } from './PasteDialog';

const good: ParsedRow = { line: 1, raw: 'x', left: '2022-03-12', returned: '2022-05-21' };
const bad: ParsedRow = { line: 2, raw: 'y', error: 'Could not read the second date.' };

const setup = (props: Partial<React.ComponentProps<typeof PasteDialog>> = {}) => {
  const handlers = { onTextChange: vi.fn(), onImport: vi.fn(), onClose: vi.fn() };
  render(<PasteDialog open text="" rows={[]} {...handlers} {...props} />);
  return handlers;
};

describe('PasteDialog', () => {
  it('is an accessible dialog with a labelled textarea', () => {
    setup();
    expect(screen.getByRole('dialog', { name: 'Paste trips' })).toBeInTheDocument();
    expect(screen.getByLabelText(/One trip per line/)).toBeInTheDocument();
  });

  it('is hidden when closed', () => {
    setup({ open: false });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('previews valid rows and explains bad ones', () => {
    setup({ rows: [good, bad] });
    const preview = screen.getByRole('list', { name: 'Preview' });
    expect(preview).toHaveTextContent('12 Mar 2022 to 21 May 2022');
    expect(preview).toHaveTextContent('Line 2: Could not read the second date.');
  });

  it('imports only when something is valid', async () => {
    const { onImport } = setup({ rows: [bad] });
    expect(screen.getByRole('button', { name: 'Import 0 trips' })).toBeDisabled();
    expect(onImport).not.toHaveBeenCalled();
  });

  it('reports typing, import and cancel', async () => {
    const { onTextChange, onImport, onClose } = setup({ rows: [good, good] });
    await userEvent.type(screen.getByLabelText(/One trip per line/), 'a');
    expect(onTextChange).toHaveBeenCalledWith('a');
    await userEvent.click(screen.getByRole('button', { name: 'Import 2 trips' }));
    expect(onImport).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
