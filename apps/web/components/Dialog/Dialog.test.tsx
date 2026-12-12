import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dialog, type DialogBindings } from './Dialog';

const bindings = (): DialogBindings => ({
  ref: null,
  onMouseDown: vi.fn(),
  onClick: vi.fn(),
  onClose: vi.fn(),
});

describe('Dialog', () => {
  it('renders its children in a dialog named by the given element', () => {
    render(
      <Dialog bindings={bindings()} labelledBy="t" describedBy="d">
        <h2 id="t">Title</h2>
        <p id="d">Details</p>
      </Dialog>,
    );
    const dialog = document.querySelector('dialog')!;
    expect(dialog).toHaveAttribute('aria-labelledby', 't');
    expect(dialog).toHaveAttribute('aria-describedby', 'd');
    expect(dialog).toHaveTextContent('Title');
  });

  it('hands mouse and close events to its bindings and holds no behaviour of its own', async () => {
    const b = bindings();
    render(
      <Dialog bindings={b} labelledBy="t">
        <h2 id="t">Title</h2>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole('dialog', { hidden: true }));
    expect(b.onMouseDown).toHaveBeenCalledOnce();
    expect(b.onClick).toHaveBeenCalledOnce();
    expect(b.onClose).not.toHaveBeenCalled();
  });
});
