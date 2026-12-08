import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Timeline } from '@/lib/timeline';
import { TimelineStrip } from './TimelineStrip';

const timeline: Timeline = {
  from: '2022-05-01',
  to: '2027-05-01',
  summary: 'Five years to 1 May 2027: 1 absence totalling 20 days.',
  boundaries: [20, 40, 60, 80],
  segments: [
    { kind: 'present', start: '2022-05-01', end: '2022-06-01', days: 31, widthPct: 60 },
    { kind: 'absent', start: '2022-06-01', end: '2022-06-21', days: 20, widthPct: 10 },
    { kind: 'present', start: '2022-06-21', end: '2027-05-01', days: 100, widthPct: 30 },
  ],
};

describe('TimelineStrip', () => {
  it('describes the bar in text for assistive tech', () => {
    render(<TimelineStrip timeline={timeline} />);
    expect(screen.getByRole('img', { name: timeline.summary })).toBeInTheDocument();
  });

  it('sizes each segment by its share and distinguishes absences', () => {
    const { container } = render(<TimelineStrip timeline={timeline} />);
    const segs = container.querySelectorAll<HTMLElement>('[data-kind]');
    expect([...segs].map((s) => [s.dataset.kind, s.style.width])).toEqual([
      ['present', '60%'],
      ['absent', '10%'],
      ['present', '30%'],
    ]);
  });

  it('shows the date range, a hatching note and the period boundaries', () => {
    render(<TimelineStrip timeline={timeline} />);
    expect(screen.getByText('1 May 2022')).toBeInTheDocument();
    expect(screen.getByText('1 May 2027')).toBeInTheDocument();
    expect(screen.getByText('Hatched = outside NZ')).toBeInTheDocument();
    expect(screen.getAllByTestId('boundary')).toHaveLength(4);
  });
});
