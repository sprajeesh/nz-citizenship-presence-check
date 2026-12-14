import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Select } from './Select';

const options = [
  { value: 12, label: '12 months' },
  { value: 24, label: '24 months' },
];

describe('Select', () => {
  it('shows the current value and reports a change as text', async () => {
    const onChange = vi.fn();
    render(<Select label="Range" value={12} options={options} onChange={onChange} />);
    expect(screen.getByLabelText('Range')).toHaveValue('12');
    await userEvent.selectOptions(screen.getByLabelText('Range'), '24');
    expect(onChange).toHaveBeenCalledWith('24');
  });

  it('describes itself with its hint', () => {
    render(<Select label="Range" value={12} options={options} onChange={() => {}} hint="Months" />);
    expect(screen.getByLabelText('Range')).toHaveAccessibleDescription('Months');
  });
});
