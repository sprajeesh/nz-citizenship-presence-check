import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Input } from '@kcp/domain';
import { TravelImpactContainer } from './TravelImpactContainer';

const input: Input = {
  residenceStart: '2022-09-01',
  trips: [{ id: 'a', left: '2025-01-01', returned: '2025-02-01' }],
};
const set = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('TravelImpactContainer', () => {
  it('shows nothing until both dates are valid, then the hypothetical impact', () => {
    render(<TravelImpactContainer input={input} today="2026-12-08" />);
    expect(screen.queryByText(/Hypothetical result/)).toBeNull();
    set('Hypothetical departure date', '2027-01-01');
    set('Hypothetical return date', '2027-08-01');
    expect(screen.getByText(/Hypothetical result, not your recorded history/)).toBeInTheDocument();
    expect(screen.getByText(/moves \d+ days later/)).toBeInTheDocument();
  });

  it('flags out-of-range dates instead of calculating', () => {
    render(<TravelImpactContainer input={input} today="2026-12-08" />);
    set('Hypothetical departure date', '2040-01-01');
    set('Hypothetical return date', '2040-02-01');
    expect(screen.getByText(/outside the range the planner calculates/)).toBeInTheDocument();
    expect(screen.queryByText(/Hypothetical result/)).toBeNull();
  });

  it('can be cleared, and leaves the recorded trips alone', () => {
    const before = JSON.stringify(input);
    render(<TravelImpactContainer input={input} today="2026-12-08" />);
    set('Hypothetical departure date', '2027-01-01');
    set('Hypothetical return date', '2027-02-01');
    fireEvent.click(screen.getByRole('button', { name: 'Clear what-if trip' }));
    expect(screen.queryByText(/Hypothetical result/)).toBeNull();
    expect(screen.getByLabelText('Hypothetical departure date')).toHaveValue('');
    expect(JSON.stringify(input)).toBe(before);
  });
});
