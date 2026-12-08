import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { analyze } from '@/lib/analysis';
import { exampleState } from '@/lib/state';
import { VerifyContainer } from './VerifyContainer';

const analysis = analyze(exampleState(), '2026-12-08')!;
const ok = (body: unknown) =>
  vi.fn().mockResolvedValue({ ok: true, json: async () => body }) as unknown as typeof fetch;
const click = () => userEvent.click(screen.getByRole('button', { name: 'Verify on server' }));

describe('VerifyContainer', () => {
  it('shows a match when the server agrees', async () => {
    const fetchImpl = ok({ results: analysis.results, windows: analysis.windows });
    render(<VerifyContainer analysis={analysis} buffer={0} fetchImpl={fetchImpl} />);
    await click();
    expect(await screen.findByText('Server result matches.')).toBeInTheDocument();
  });

  it('flags a mismatch', async () => {
    const results = structuredClone(analysis.results);
    results[5]!.total += 1;
    render(
      <VerifyContainer
        analysis={analysis}
        buffer={0}
        fetchImpl={ok({ results, windows: analysis.windows })}
      />,
    );
    await click();
    expect(await screen.findByText(/differs from this page/)).toBeInTheDocument();
  });

  it('keeps working when the API is unreachable', async () => {
    const fetchImpl = vi
      .fn()
      .mockRejectedValue(new TypeError('Failed to fetch')) as unknown as typeof fetch;
    render(<VerifyContainer analysis={analysis} buffer={0} fetchImpl={fetchImpl} />);
    await click();
    expect(await screen.findByText(/Server unreachable/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Verify on server' })).toBeEnabled();
  });

  it('forgets the result when the inputs change', async () => {
    const fetchImpl = ok({ results: analysis.results, windows: analysis.windows });
    const { rerender } = render(
      <VerifyContainer analysis={analysis} buffer={0} fetchImpl={fetchImpl} />,
    );
    await click();
    await screen.findByText('Server result matches.');
    rerender(<VerifyContainer analysis={{ ...analysis }} buffer={0} fetchImpl={fetchImpl} />);
    expect(screen.queryByText('Server result matches.')).toBeNull();
  });
});
