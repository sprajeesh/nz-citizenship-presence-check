import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { PreviewRow } from '@/lib/importPreview';
import { useModalDialog } from '@/containers/DialogContainer/useModalDialog';
import { ImportDialog, type ImportDialogProps } from './ImportDialog';

function Wrapped(props: Omit<ImportDialogProps, 'dialog'>) {
  const dialog = useModalDialog(true, props.onClose);
  return <ImportDialog dialog={dialog} {...props} />;
}

const rows: PreviewRow[] = [
  { line: 1, status: 'new', left: '2022-03-12', returned: '2022-05-21' },
  { line: 2, status: 'invalid', message: 'Could not read the second date.' },
  {
    line: 3,
    status: 'duplicate',
    left: '2023-01-01',
    returned: '2023-01-05',
    message: 'Already in your list.',
  },
  {
    line: 4,
    status: 'overlap',
    left: '2023-01-03',
    returned: '2023-01-09',
    message: 'Overlaps line 3.',
  },
  {
    line: 5,
    status: 'limit',
    left: '2024-01-01',
    returned: '2024-01-02',
    message: 'Over the maximum number of trips.',
  },
];

const setup = (preview: PreviewRow[] = rows) => {
  const h = { onTextChange: vi.fn(), onImport: vi.fn(), onClose: vi.fn() };
  render(<Wrapped text="" preview={preview} {...h} />);
  return h;
};

describe('ImportDialog', () => {
  it('is a named dialog with format help and a labelled textarea', () => {
    setup([]);
    expect(screen.getByRole('dialog', { name: 'Import trips' })).toBeInTheDocument();
    expect(screen.getByText('Example')).toBeInTheDocument();
    expect(screen.getByLabelText('Paste your trips')).toBeInTheDocument();
  });

  it('labels every row with its status, in words', () => {
    setup();
    const items = screen.getAllByRole('listitem');
    const labels = ['Will import', 'Invalid', 'Duplicate', 'Overlap', 'Too many'];
    labels.forEach((label, i) => expect(items[i]).toHaveTextContent(label));
    expect(screen.getByText(/1 trip will be imported, 4 will be skipped/)).toBeInTheDocument();
  });

  it('disables Import when nothing is importable', () => {
    setup([rows[1]!]);
    expect(screen.getByRole('button', { name: 'Import 0 trips' })).toBeDisabled();
  });

  it('reports typing, import and cancel', async () => {
    const { onTextChange, onImport, onClose } = setup();
    await userEvent.type(screen.getByLabelText('Paste your trips'), 'a');
    expect(onTextChange).toHaveBeenCalledWith('a');
    await userEvent.click(screen.getByRole('button', { name: 'Import 1 trip' }));
    expect(onImport).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
