import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TextField } from './TextField';

describe('TextField', () => {
  it('associates the label with the input', () => {
    render(<TextField label="Name" value="a" onChange={() => {}} />);
    expect(screen.getByLabelText('Name')).toHaveValue('a');
  });

  it('emits typed text', async () => {
    const onChange = vi.fn();
    render(<TextField label="Name" value="" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Name'), 'x');
    expect(onChange).toHaveBeenCalledWith('x');
  });

  it('exposes the error to assistive tech', () => {
    render(<TextField label="Name" value="" onChange={() => {}} error="Required" />);
    const input = screen.getByLabelText('Name');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Required');
  });
});
