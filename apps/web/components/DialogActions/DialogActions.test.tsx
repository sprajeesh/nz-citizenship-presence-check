import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DialogActions } from './DialogActions';

describe('DialogActions', () => {
  it('renders its buttons in order, stacked in reverse on phones', () => {
    render(
      <DialogActions>
        <button>Cancel</button>
        <button>Save</button>
      </DialogActions>,
    );
    const buttons = screen.getAllByRole('button').map((b) => b.textContent);
    expect(buttons).toEqual(['Cancel', 'Save']);
    expect(screen.getByRole('button', { name: 'Save' }).parentElement).toHaveClass(
      'flex-col-reverse',
      'sm:flex-row',
    );
  });
});
