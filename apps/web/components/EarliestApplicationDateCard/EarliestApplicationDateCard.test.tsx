import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { analyze } from '@/lib/analysis';
import { buildDashboard } from '@/lib/dashboard';
import { emptyState } from '@/lib/state';
import { exampleState } from '@/lib/testState';
import { EarliestApplicationDateCard } from './EarliestApplicationDateCard';

const render_ = (s = exampleState()) => {
  const d = buildDashboard(s, analyze(s, '2026-12-08')!);
  render(
    <EarliestApplicationDateCard
      dates={d.dates}
      atEarliest={d.atEarliest}
      today="2026-12-08"
      searchYears={10}
      strictCounting={s.settings.strictCounting}
    />,
  );
};

describe('EarliestApplicationDateCard', () => {
  it('shows the date, the period, annual status and when it stops qualifying', () => {
    render_();
    expect(screen.getAllByText(/10 April 2027/).length).toBeGreaterThan(0);
    expect(screen.getByText('5 of 5 years met')).toBeInTheDocument();
    expect(screen.getByText('Until 13 Jun 2027')).toBeInTheDocument();
    expect(screen.getByText('None configured')).toBeInTheDocument();
    expect(screen.getByText('No buffer set')).toBeInTheDocument();
  });
  it('compares with the buffered date and says the buffer is not official', () => {
    const s = exampleState();
    s.settings.buffer = 7;
    render_(s);
    expect(screen.getByText('27 November 2028')).toBeInTheDocument();
    expect(screen.getByText(/The buffered date is \d+ days later/)).toBeInTheDocument();
    expect(screen.getByText('No: this is the unbuffered date')).toBeInTheDocument();
  });
  it('explains when nothing qualifies', () => {
    render_({ ...emptyState(), residenceStart: '2040-01-01' });
    expect(
      screen.getByText(/No date meeting the presence tests was found in the next 10 years/),
    ).toBeInTheDocument();
  });
});
