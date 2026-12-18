import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Toggle } from './Toggle';

describe('Toggle', () => {
  it('is a labelled switch reflecting its state', () => {
    render(<Toggle label="Planned" checked onChange={() => {}} />);
    expect(screen.getByRole('switch', { name: /Planned/ })).toBeChecked();
  });

  it('reports the new value', async () => {
    const onChange = vi.fn();
    render(<Toggle label="Planned" checked={false} onChange={onChange} hint="Future trip" />);
    await userEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByText('Future trip')).toBeInTheDocument();
  });

  it('cannot be changed while disabled', async () => {
    const onChange = vi.fn();
    render(<Toggle label="Planned" checked={false} onChange={onChange} disabled />);
    await userEvent.click(screen.getByRole('switch'));
    expect(screen.getByRole('switch')).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });
});
