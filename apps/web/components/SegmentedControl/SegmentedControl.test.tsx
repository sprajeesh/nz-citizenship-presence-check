import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl } from './SegmentedControl';

const options = [
  { value: 'today', label: 'Today', hint: 'Count to today' },
  { value: 'earliest', label: 'Earliest', hint: 'Count to the earliest date' },
] as const;

describe('SegmentedControl', () => {
  it('marks the selected option and reports a change', async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl label="Count to" value="today" options={options} onChange={onChange} />,
    );
    expect(screen.getByRole('group', { name: 'Count to' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Today' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Earliest' }));
    expect(onChange).toHaveBeenCalledWith('earliest');
  });
});
