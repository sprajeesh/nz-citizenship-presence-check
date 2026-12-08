import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VerdictCard } from './VerdictCard';

describe('VerdictCard', () => {
  it('states the headline and detail', () => {
    render(
      <VerdictCard
        tone="ok"
        headline="You can apply from 10 Apr."
        detail="32 days in."
        onCopy={() => {}}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('You can apply from 10 Apr.');
    expect(screen.getByText('32 days in.')).toBeInTheDocument();
  });

  it.each([
    ['ok', 'Eligible'],
    ['warn', 'Eligible, thin margin'],
    ['bad', 'Not eligible yet'],
  ] as const)('labels the %s tone in words, not just colour', (tone, label) => {
    render(<VerdictCard tone={tone} headline="x" onCopy={() => {}} />);
    expect(screen.getByRole('heading', { name: label })).toBeInTheDocument();
  });

  it('copies on click and confirms', async () => {
    const onCopy = vi.fn();
    const { rerender } = render(<VerdictCard tone="ok" headline="x" onCopy={onCopy} />);
    await userEvent.click(screen.getByRole('button', { name: 'Copy summary' }));
    expect(onCopy).toHaveBeenCalledOnce();
    rerender(<VerdictCard tone="ok" headline="x" copied onCopy={onCopy} />);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });
});
