import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ResultsHeader } from './ResultsHeader';

describe('ResultsHeader', () => {
  it('has a heading and the two summary actions', async () => {
    const onPrint = vi.fn();
    const onReset = vi.fn();
    render(<ResultsHeader onPrint={onPrint} onReset={onReset} />);
    expect(screen.getByRole('heading', { name: 'Results' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Print summary' }));
    await userEvent.click(screen.getByRole('button', { name: 'Reset and clear data' }));
    expect(onPrint).toHaveBeenCalledOnce();
    expect(onReset).toHaveBeenCalledOnce();
  });
});
