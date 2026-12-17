import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { analyze } from '@/lib/analysis';
import { buildDashboard } from '@/lib/dashboard';
import { emptyState } from '@/lib/state';
import { exampleState } from '@/lib/testState';
import { TotalPresenceSummary } from './TotalPresenceSummary';

const dashFor = (s = exampleState()) => buildDashboard(s, analyze(s, '2026-12-08')!);

describe('TotalPresenceSummary', () => {
  it('warns that a reached total does not outweigh a failed year', () => {
    const d = dashFor();
    render(<TotalPresenceSummary total={d.today.total} allPeriodsPass={d.today.allPeriodsPass} />);
    expect(screen.getAllByText(/1,507/).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/Total requirement reached with 157 days to spare/),
    ).toBeInTheDocument();
    expect(screen.getByText(/at least one annual requirement is not/)).toBeInTheDocument();
  });
  it('shows days remaining when the total is unmet', () => {
    const d = dashFor({ ...emptyState(), residenceStart: '2024-01-01' });
    render(<TotalPresenceSummary total={d.today.total} allPeriodsPass={d.today.allPeriodsPass} />);
    expect(screen.getByText(/278 days remaining/)).toBeInTheDocument();
    expect(screen.queryByText(/at least one annual requirement/)).toBeNull();
  });
});
