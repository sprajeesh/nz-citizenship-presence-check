import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RangeField } from './RangeField';

describe('RangeField', () => {
  it('is a labelled slider that reports numbers', () => {
    const onChange = vi.fn();
    render(
      <RangeField
        label="Margin"
        value={3}
        min={0}
        max={14}
        onChange={onChange}
        hint="Spare days"
        valueText="3 days"
        display="3 days"
        scale={['0 days', '14 days']}
      />,
    );
    const slider = screen.getByRole('slider', { name: 'Margin' });
    expect(slider).toHaveValue('3');
    expect(slider).toHaveAccessibleDescription('Spare days');
    expect(slider).toHaveAttribute('aria-valuetext', '3 days');
    fireEvent.change(slider, { target: { value: '7' } });
    expect(onChange).toHaveBeenCalledWith(7);
  });
});
