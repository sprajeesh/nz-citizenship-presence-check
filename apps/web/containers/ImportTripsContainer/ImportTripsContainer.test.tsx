import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ImportTripsContainer } from './ImportTripsContainer';

const existing = [{ id: 'x', left: '2022-03-12', returned: '2022-05-21', planned: false }];

function setup() {
  const onImport = vi.fn();
  const onClose = vi.fn();
  render(
    <ImportTripsContainer
      open
      existing={existing}
      capacity={10}
      onImport={onImport}
      onClose={onClose}
    />,
  );
  return { onImport, onClose };
}

describe('ImportTripsContainer', () => {
  it('previews every line and imports only the new ones', async () => {
    const { onImport } = setup();
    await userEvent.click(screen.getByLabelText('Paste your trips'));
    await userEvent.paste(
      '12 Mar 2022, 21 May 2022\nrubbish\n2023-02-07,2023-08-14\n2023-03-01,2023-03-05',
    );
    const preview = screen.getByRole('list', { name: 'Preview' });
    expect(preview).toHaveTextContent('Line 2');
    expect(preview).toHaveTextContent('Already in your list.');
    expect(preview).toHaveTextContent('Overlaps line 3');
    expect(screen.getByText(/1 trip will be imported, 3 will be skipped/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Import 1 trip' }));
    expect(onImport).toHaveBeenCalledWith([{ left: '2023-02-07', returned: '2023-08-14' }]);
  });

  it('disables Import while nothing is importable', () => {
    setup();
    expect(screen.getByRole('button', { name: 'Import 0 trips' })).toBeDisabled();
  });

  it('discards the text on cancel', async () => {
    const { onClose } = setup();
    await userEvent.click(screen.getByLabelText('Paste your trips'));
    await userEvent.paste('2023-02-07,2023-08-14');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.getByLabelText('Paste your trips')).toHaveValue('');
  });
});
