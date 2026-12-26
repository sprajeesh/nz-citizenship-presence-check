import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('shows its tooltip without changing its name', () => {
    render(<Button title="Keep your changes">Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'title',
      'Keep your changes',
    );
  });

  it('renders its label and defaults to type=button', () => {
    render(<Button title="Tip">Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('calls onClick', async () => {
    const onClick = vi.fn();
    render(
      <Button title="Tip" onClick={onClick}>
        Go
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('hides the icon from assistive tech and respects disabled', () => {
    render(
      <Button title="Tip" icon={<svg data-testid="i" />} disabled>
        Go
      </Button>,
    );
    expect(screen.getByTestId('i').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button')).toBeDisabled();
  });
});

describe('Button padding', () => {
  it('pads text buttons and squares icon-only buttons', () => {
    render(
      <>
        <Button title="Tip">Save</Button>
        <Button title="Tip" aria-label="Next" icon={<svg />} />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass('px-4');
    const icon = screen.getByRole('button', { name: 'Next' });
    expect(icon).toHaveClass('w-control');
    expect(icon).not.toHaveClass('px-4');
  });
});
