import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WhatIfPanel } from './WhatIfPanel';

const items = [{ id: 'p', label: 'Planned trip 4', offset: 3 }];

describe('WhatIfPanel', () => {
  it('shows a slider per planned trip with its signed shift', () => {
    render(<WhatIfPanel items={items} onShift={vi.fn()} onShiftEnd={vi.fn()} />);
    expect(screen.getByLabelText('Planned trip 4: shift +3 days')).toHaveValue('3');
  });

  it('reports shifts and the end of a drag', () => {
    const onShift = vi.fn();
    const onShiftEnd = vi.fn();
    render(<WhatIfPanel items={items} onShift={onShift} onShiftEnd={onShiftEnd} range={30} />);
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('min', '-30');
    fireEvent.change(slider, { target: { value: '-5' } });
    expect(onShift).toHaveBeenCalledWith('p', -5);
    fireEvent.pointerUp(slider);
    fireEvent.keyUp(slider, { key: 'ArrowRight' });
    expect(onShiftEnd).toHaveBeenCalledTimes(2);
  });

  it('uses singular for one day', () => {
    render(
      <WhatIfPanel
        items={[{ id: 'p', label: 'Trip', offset: -1 }]}
        onShift={vi.fn()}
        onShiftEnd={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('Trip: shift -1 day')).toBeInTheDocument();
  });
});
