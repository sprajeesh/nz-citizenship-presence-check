import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { analyze } from '@/lib/analysis';
import { buildDashboard } from '@/lib/dashboard';
import { buildExplanation } from '@/lib/explanation';
import { exampleState } from '@/lib/testState';
import { CalculationExplanation } from './CalculationExplanation';

const s = exampleState();
const a = analyze(s, '2026-12-08')!;
const explanation = buildExplanation(s, a, buildDashboard(s, a));

describe('CalculationExplanation', () => {
  it('is collapsed until opened, then explains each step and links to the official source', async () => {
    render(
      <CalculationExplanation
        explanation={explanation}
        officialUrl="https://example.test/official"
      />,
    );
    const summary = screen.getByText('How is this calculated?');
    expect(summary.closest('details')).not.toHaveAttribute('open');
    await userEvent.click(summary);
    expect(summary.closest('details')).toHaveAttribute('open');
    expect(
      screen.getByRole('heading', { name: '2. The five 12-month periods' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/independent planning aid/)).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /Official New Zealand citizenship guidance/ });
    expect(link).toHaveAttribute('href', 'https://example.test/official');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });
  it('lists the trips used', () => {
    render(<CalculationExplanation explanation={explanation} officialUrl="#" />);
    expect(screen.getByText('Trips used (4 of 4)')).toBeInTheDocument();
  });
});
