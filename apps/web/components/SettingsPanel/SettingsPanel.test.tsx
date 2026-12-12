import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '@/lib/state';
import { SettingsPanel } from './SettingsPanel';

const setup = (settings = DEFAULT_SETTINGS) => {
  const onChange = vi.fn();
  render(<SettingsPanel settings={settings} onChange={onChange} />);
  return onChange;
};

describe('SettingsPanel', () => {
  it('reflects the current settings', () => {
    setup({ strictCounting: true, buffer: 5, months: 36 });
    expect(screen.getByRole('switch', { name: /Strict day counting/ })).toBeChecked();
    expect(screen.getByLabelText(/Application safety margin/)).toHaveValue('5');
    expect(screen.getByText('5 days')).toBeInTheDocument();
    expect(screen.getByLabelText('Calendar range')).toHaveValue('36');
  });

  it('reports each change as a patch', async () => {
    const onChange = setup();
    await userEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenLastCalledWith({ strictCounting: true });
    fireEvent.change(screen.getByLabelText(/Application safety margin/), {
      target: { value: '9' },
    });
    expect(onChange).toHaveBeenLastCalledWith({ buffer: 9 });
    await userEvent.selectOptions(screen.getByLabelText('Calendar range'), '12');
    expect(onChange).toHaveBeenLastCalledWith({ months: 12 });
  });

  it('limits the buffer to 0..14', () => {
    setup();
    const slider = screen.getByLabelText(/Application safety margin/);
    expect(slider).toHaveAttribute('min', '0');
    expect(slider).toHaveAttribute('max', '14');
  });
});
