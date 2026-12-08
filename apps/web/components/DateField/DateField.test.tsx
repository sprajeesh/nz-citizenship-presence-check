import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DateField } from './DateField';

describe('DateField', () => {
  it('shows an ISO value under its label', () => {
    render(<DateField label="Left" value="2022-03-12" onChange={() => {}} />);
    expect(screen.getByLabelText('Left')).toHaveValue('2022-03-12');
  });

  it('reports ISO on change', () => {
    const onChange = vi.fn();
    render(<DateField label="Left" value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Left'), { target: { value: '2023-01-02' } });
    expect(onChange).toHaveBeenCalledWith('2023-01-02');
  });

  it('keeps the label available to screen readers when visually hidden', () => {
    render(<DateField label="Left" value="" onChange={() => {}} hideLabel />);
    expect(screen.getByLabelText('Left')).toBeInTheDocument();
  });

  it('describes errors', () => {
    render(<DateField label="Left" value="" onChange={() => {}} error="Required" />);
    expect(screen.getByLabelText('Left')).toHaveAccessibleDescription('Required');
  });

  it('can be marked invalid without a message', () => {
    render(<DateField label="Left" value="" onChange={() => {}} invalid />);
    expect(screen.getByLabelText('Left')).toBeInvalid();
  });
});
