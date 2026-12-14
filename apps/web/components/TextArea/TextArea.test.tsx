import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TextArea } from './TextArea';

describe('TextArea', () => {
  it('is labelled and reports typing', async () => {
    const onChange = vi.fn();
    render(<TextArea label="Notes" value="" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Notes'), 'a');
    expect(onChange).toHaveBeenCalledWith('a');
  });

  it('links its error and marks itself invalid', () => {
    render(<TextArea label="Notes" value="" onChange={() => {}} error="Too short" />);
    const box = screen.getByLabelText('Notes');
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(box).toHaveAccessibleDescription('Too short');
  });
});
