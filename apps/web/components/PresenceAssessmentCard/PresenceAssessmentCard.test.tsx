import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PresenceAssessmentCard } from './PresenceAssessmentCard';

const props = {
  status: {
    status: 'not-yet' as const,
    tone: 'bad' as const,
    label: 'Not yet meeting the requirements',
    headline: 'You do not yet meet the presence requirements.',
    detail: 'See the date below.',
  },
  earliestDate: '10 April 2027',
  earliestDistance: 'in about 4 months',
  noDateReason: 'No qualifying date was found.',
  stats: {
    presentDays: 1507,
    absentDays: 319,
    trips: 4,
    planned: 1,
    period: 'a to b',
    asOf: 'today',
  },
  disclaimer: 'Other requirements still apply.',
  actions: <button>act</button>,
};

describe('PresenceAssessmentCard', () => {
  it('leads with the earliest date and shows the headline numbers', () => {
    render(<PresenceAssessmentCard {...props} />);
    expect(screen.getByText('10 April 2027')).toBeInTheDocument();
    expect(screen.getByText('1507')).toBeInTheDocument();
    expect(screen.getByText('1 planned trip')).toBeInTheDocument();
    expect(screen.getByText('Not yet meeting the requirements')).toBeInTheDocument();
    expect(screen.getByText('Other requirements still apply.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'act' })).toBeInTheDocument();
  });
  it('explains rather than inventing a date', () => {
    render(<PresenceAssessmentCard {...props} earliestDate={null} />);
    expect(screen.getByText('No qualifying date was found.')).toBeInTheDocument();
    expect(screen.queryByText('10 April 2027')).toBeNull();
  });
  it('announces status changes politely', () => {
    render(<PresenceAssessmentCard {...props} />);
    expect(screen.getByTestId('assessment-status')).toHaveAttribute('aria-live', 'polite');
  });
});
