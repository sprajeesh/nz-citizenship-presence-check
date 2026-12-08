import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PeriodBar } from './PeriodBar';

const props = {
  label: 'Period 1',
  value: 246,
  required: 240,
  fill: 0.67,
  threshold: 0.66,
  pass: true,
  note: '6 spare',
};

describe('PeriodBar', () => {
  it('exposes a meter with a readable value', () => {
    render(<PeriodBar {...props} />);
    expect(screen.getByRole('meter', { name: 'Period 1' })).toHaveAttribute(
      'aria-valuetext',
      '246 of 240 days, requirement met',
    );
  });

  it('shows days and the spare note as text', () => {
    render(<PeriodBar {...props} caption="1 Jan to 31 Dec" />);
    expect(screen.getByText(/246 \/ 240 days · 6 spare/)).toBeInTheDocument();
    expect(screen.getByText('1 Jan to 31 Dec')).toBeInTheDocument();
  });

  it('positions the requirement line', () => {
    render(<PeriodBar {...props} />);
    expect(screen.getByTestId('threshold')).toHaveStyle({ left: '66%' });
  });

  it('says when the requirement is not met', () => {
    render(<PeriodBar {...props} value={178} pass={false} note="62 short" />);
    expect(screen.getByRole('meter')).toHaveAttribute(
      'aria-valuetext',
      '178 of 240 days, requirement not met',
    );
  });
});
