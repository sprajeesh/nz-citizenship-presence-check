import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { runScenario } from '@/lib/scenario';
import { TravelImpactSimulator } from './TravelImpactSimulator';

const impact = runScenario({ residenceStart: '2022-09-01', trips: [] }, '2026-12-08', {
  left: '2027-01-01',
  returned: '2027-02-01',
});

describe('TravelImpactSimulator', () => {
  it('says the trip is not saved and clears on request', async () => {
    const onReset = vi.fn();
    render(
      <TravelImpactSimulator
        left="2027-01-01"
        returned="2027-02-01"
        onChange={() => {}}
        onReset={onReset}
        problem={null}
        impact={null}
      />,
    );
    expect(screen.getByText('not saved')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear what-if trip' }));
    expect(onReset).toHaveBeenCalled();
  });
  it('disables clear while empty and reports no problem yet', () => {
    render(
      <TravelImpactSimulator
        left=""
        returned=""
        onChange={() => {}}
        onReset={() => {}}
        problem="Enter both"
        impact={null}
      />,
    );
    expect(screen.getByRole('button', { name: 'Clear what-if trip' })).toBeDisabled();
    expect(screen.queryByText('Enter both')).toBeNull();
  });
  it('reports a problem with the dates', () => {
    render(
      <TravelImpactSimulator
        left="2027-01-01"
        returned=""
        onChange={() => {}}
        onReset={() => {}}
        problem="Enter both a departure and a return date."
        impact={null}
      />,
    );
    expect(screen.getByText('Enter both a departure and a return date.')).toBeInTheDocument();
  });
  it('labels results as hypothetical and shows changes per period', () => {
    render(
      <TravelImpactSimulator
        left="2027-01-01"
        returned="2027-02-01"
        onChange={() => {}}
        onReset={() => {}}
        problem={null}
        impact={impact}
      />,
    );
    expect(screen.getByText(/Hypothetical result, not your recorded history/)).toBeInTheDocument();
    expect(screen.getByText('Your earliest potential date does not change.')).toBeInTheDocument();
    expect(screen.getByRole('table')).toHaveTextContent('Year 1');
    expect(screen.getAllByText('−30').length).toBeGreaterThan(0);
  });
  it('reports edits', async () => {
    const onChange = vi.fn();
    render(
      <TravelImpactSimulator
        left=""
        returned=""
        onChange={onChange}
        onReset={() => {}}
        problem={null}
        impact={null}
      />,
    );
    await userEvent.type(screen.getByLabelText('Hypothetical departure date'), '2027-01-01');
    expect(onChange).toHaveBeenCalledWith({ left: '2027-01-01' });
  });
});
