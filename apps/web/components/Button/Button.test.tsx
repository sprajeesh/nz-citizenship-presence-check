import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders its label and defaults to type=button', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('calls onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('hides the icon from assistive tech and respects disabled', () => {
    render(
      <Button icon={<svg data-testid="i" />} disabled>
        Go
      </Button>,
    );
    expect(screen.getByTestId('i').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
