import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SummaryActions } from './SummaryActions';

describe('SummaryActions', () => {
  it('offers print, copy and reset', async () => {
    const [onPrint, onCopy, onReset] = [vi.fn(), vi.fn(), vi.fn()];
    render(<SummaryActions onPrint={onPrint} onCopy={onCopy} onReset={onReset} />);
    await userEvent.click(screen.getByRole('button', { name: 'Print summary' }));
    await userEvent.click(screen.getByRole('button', { name: 'Copy summary' }));
    await userEvent.click(screen.getByRole('button', { name: 'Reset and clear data' }));
    expect([onPrint, onCopy, onReset].map((f) => f.mock.calls.length)).toEqual([1, 1, 1]);
  });
  it('confirms a copy and is hidden when printing', () => {
    render(<SummaryActions onPrint={() => {}} onCopy={() => {}} onReset={() => {}} copied />);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Summary actions' }).className).toContain(
      'print:hidden',
    );
  });
});
