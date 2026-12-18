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
  presence: {
    earliest: '10 April 2027',
    buffered: null,
    countedTo: '10 April 2027 (earliest potential date)',
    status: 'You do not yet meet the presence requirements.',
    span: '11 Apr 2022 to 9 Apr 2027',
    periods: [
      { index: 1, range: '10 Apr 2026 to 9 Apr 2027', days: 240, spare: 0, result: 'Passed' },
    ],
    total: 1400,
    totalRequired: 1350,
    totalSpare: 50,
    absentTotal: 100,
  },
  disclaimer: 'Planning aid only. Other requirements apply.',
  diaDifference: 'How this differs from DIA. Run the official check.',
  officialUrl: 'https://example.test/official',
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
    expect(tables).toHaveLength(3);
    expect(tables[0]).toHaveTextContent('12 Mar 2022');
    expect(tables[1]).toHaveTextContent('Passed');
    expect(tables[2]).toHaveTextContent('1460');
    expect(doc).toHaveTextContent('Earliest potential application date: 10 April 2027');
    expect(doc).toHaveTextContent('https://example.test/official');
    expect(doc).toHaveTextContent('Days in New Zealand if you apply on 12 May 2027');
  });

  it('omits the period table without a best date', () => {
    render(<PrintSummary view={{ ...view, bestDate: null }} />);
    expect(screen.queryByText(/Days in New Zealand if you apply/)).toBeNull();
  });

  it('prints the calculation explanation when provided', () => {
    const explanation = {
      steps: [
        {
          id: 'residence',
          title: 'Where counting starts',
          body: 'Counting starts on 5 April 2019.',
        },
      ],
      trips: [],
    };
    render(<PrintSummary view={view} explanation={explanation} />);
    expect(screen.getByRole('heading', { name: 'How this was calculated' })).toBeInTheDocument();
    expect(screen.getByText(/Where counting starts/)).toBeInTheDocument();
    expect(screen.getByText(/Counting starts on 5 April 2019/)).toBeInTheDocument();
  });

  it.each([undefined, null, { steps: [], trips: [] }])(
    'omits the explanation section when there is nothing to show (%j)',
    (explanation) => {
      render(<PrintSummary view={view} explanation={explanation} />);
      expect(screen.queryByRole('heading', { name: 'How this was calculated' })).toBeNull();
    },
  );
});
