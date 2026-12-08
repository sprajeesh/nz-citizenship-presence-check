import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { PrintView } from '@/lib/printView';
import { PrintSummary } from './PrintSummary';

const view: PrintView = {
  generated: '8 December 2026',
  residenceStart: '5 April 2019',
  settingsNote: 'Departure and return days counted as present; safety buffer 0 days.',
  trips: [
    { position: 1, left: '12 Mar 2022', returned: '21 May 2022', days: '70 days', planned: false },
  ],
  headline: 'You can apply from 10 Apr to 13 Jun 2027.',
  detail: 'Detail line.',
  bestDate: {
    date: '12 May 2027',
    total: 1460,
    periods: [{ index: 1, range: '12 May 2026 to 11 May 2027', days: 246, spare: 6 }],
  },
};

describe('PrintSummary', () => {
  it('is hidden on screen and revealed for print', () => {
    render(<PrintSummary view={view} />);
    const el = screen.getByLabelText('Printable summary', { selector: 'article' });
    expect(el.className).toContain('hidden');
    expect(el.className).toContain('print:block');
  });

  it('contains the result, inputs, trips and period table', () => {
    render(<PrintSummary view={view} />);
    const doc = screen.getByLabelText('Printable summary', { selector: 'article' });
    expect(doc).toHaveTextContent('You can apply from 10 Apr to 13 Jun 2027.');
    expect(doc).toHaveTextContent('Residence visa start: 5 April 2019');
    const tables = within(doc).getAllByRole('table', { hidden: true });
    expect(tables).toHaveLength(2);
    expect(tables[0]).toHaveTextContent('12 Mar 2022');
    expect(tables[1]).toHaveTextContent('1460');
    expect(doc).toHaveTextContent('Days in New Zealand if you apply on 12 May 2027');
  });

  it('omits the period table without a best date', () => {
    render(<PrintSummary view={{ ...view, bestDate: null }} />);
    expect(screen.queryByText(/Days in New Zealand if you apply/)).toBeNull();
  });
});
