import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileField } from './FileField';

describe('FileField', () => {
  it('labels the control and reports the chosen file', async () => {
    const onFile = vi.fn();
    render(<FileField label="Backup file" accept=".json" hint="JSON only" onFile={onFile} />);
    const file = new File(['{}'], 'a.json', { type: 'application/json' });
    await userEvent.upload(screen.getByLabelText('Backup file'), file);
    expect(onFile).toHaveBeenCalledWith(file);
    expect(screen.getByLabelText('Backup file')).toHaveAccessibleDescription('JSON only');
  });

  it('exposes an error to assistive tech', () => {
    render(<FileField label="Backup file" onFile={() => {}} error="Bad file" />);
    expect(screen.getByLabelText('Backup file')).toBeInvalid();
    expect(screen.getByLabelText('Backup file')).toHaveAccessibleDescription('Bad file');
  });
});
