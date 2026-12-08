import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VerifyStatus } from './VerifyStatus';

describe('VerifyStatus', () => {
  it('offers verification when idle', async () => {
    const onVerify = vi.fn();
    render(<VerifyStatus state="idle" onVerify={onVerify} />);
    await userEvent.click(screen.getByRole('button', { name: 'Verify on server' }));
    expect(onVerify).toHaveBeenCalledOnce();
  });

  it('disables the button while checking', () => {
    render(<VerifyStatus state="checking" onVerify={() => {}} />);
    expect(screen.getByRole('button', { name: 'Checking…' })).toBeDisabled();
  });

  it.each([
    ['match', 'Server result matches.'],
    ['mismatch', 'Server result differs'],
    ['unreachable', 'Server unreachable'],
  ] as const)('announces %s in words', (state, text) => {
    render(<VerifyStatus state={state} onVerify={() => {}} />);
    expect(screen.getByTestId('verify-message')).toHaveTextContent(text);
  });
});
