import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PasteTripsContainer } from './PasteTripsContainer';

describe('PasteTripsContainer', () => {
  it('previews pasted lines and imports only the valid ones', async () => {
    const onImport = vi.fn();
    render(<PasteTripsContainer onImport={onImport} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Paste trips' }));
    await userEvent.click(screen.getByLabelText(/One trip per line/));
    await userEvent.paste('12 Mar 2022, 21 May 2022\nrubbish\n2023-02-07,2023-08-14');
    expect(screen.getByRole('list', { name: 'Preview' })).toHaveTextContent('Line 2');
    await userEvent.click(screen.getByRole('button', { name: 'Import 2 trips' }));
    expect(onImport).toHaveBeenCalledWith([
      { left: '2022-03-12', returned: '2022-05-21' },
      { left: '2023-02-07', returned: '2023-08-14' },
    ]);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('discards the text on cancel', async () => {
    const onImport = vi.fn();
    render(<PasteTripsContainer onImport={onImport} />);
    await userEvent.click(screen.getByRole('button', { name: 'Paste trips' }));
    await userEvent.click(screen.getByLabelText(/One trip per line/));
    await userEvent.paste('12 Mar 2022, 21 May 2022');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await userEvent.click(screen.getByRole('button', { name: 'Paste trips' }));
    expect(screen.getByLabelText(/One trip per line/)).toHaveValue('');
    expect(onImport).not.toHaveBeenCalled();
  });
});
