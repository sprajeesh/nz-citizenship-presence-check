import { describe, expect, it } from 'vitest';
import { addMonthsIso, analyze, buildVerdict, THIN_MARGIN } from './analysis';
import { emptyState } from './state';
import { exampleState } from '@/lib/testState';
import { DIA_DIFFERENCE_HEADING, DIA_DIFFERENCE_TEXT, SITE_DISCLAIMER } from './links';

const TODAY = '2026-12-08';

describe('addMonthsIso', () => {
  it('adds months and clamps to month end', () => {
    expect(addMonthsIso('2026-12-08', 24)).toBe('2028-12-08');
    expect(addMonthsIso('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonthsIso('2026-12-08', 12)).toBe('2027-12-08');
  });
});

describe('analyze', () => {
  it('needs a valid residence date', () => {
    expect(analyze(emptyState(), TODAY)).toBeNull();
    expect(analyze({ ...emptyState(), residenceStart: '2019-13-45' }, TODAY)).toBeNull();
  });

  const a = analyze(exampleState(), TODAY)!;

  it('finds the 10 Apr to 13 Jun 2027 window and the 12 May best date', () => {
    expect(a.windows[0]).toEqual({ from: '2027-04-10', to: '2027-06-13' });
    expect(a.best?.date).toBe('2027-05-12');
    expect(a.best?.margin).toBe(6);
    expect(a.bestWindow).toEqual(a.windows[0]);
  });

  it('covers today through the chosen number of months', () => {
    expect(a.cells[0]?.date).toBe(TODAY);
    expect(a.cells.at(-1)?.date).toBe('2028-12-08');
  });

  it('classifies cells: abroad unavailable, thin amber, best and today flagged', () => {
    const cell = (d: string) => a.cells.find((c) => c.date === d)!;
    expect(cell('2027-01-15')).toMatchObject({
      status: 'unavailable',
      reason: 'abroad',
      isPlanned: true,
    });
    expect(cell('2027-05-12')).toMatchObject({ status: 'thin', isBest: true });
    expect(cell('2027-05-12').margin).toBeLessThan(THIN_MARGIN);
    expect(cell('2027-06-14').status).toBe('ineligible');
    expect(cell(TODAY).isToday).toBe(true);
    expect(cell('2027-05-12').label).toBe('12 May 2027, eligible, 6 days to spare');
  });

  it('marks dates before residence start unavailable', () => {
    const early = analyze({ ...exampleState(), residenceStart: '2027-01-01', trips: [] }, TODAY)!;
    expect(early.cells[0]).toMatchObject({ status: 'unavailable', reason: 'before-residence' });
  });

  it('a safety buffer above the best margin removes every window', () => {
    const s = exampleState();
    const buffered = analyze({ ...s, settings: { ...s.settings, buffer: 7 } }, TODAY)!;
    expect(buffered.windows.filter((w) => w.from < '2027-12-01')).toEqual([]);
  });
});

describe('buildVerdict', () => {
  it('describes the window, safest date and edge distances', () => {
    const v = buildVerdict(analyze(exampleState(), TODAY)!);
    expect(v.headline).toBe(
      'You can apply from 10 Apr to 13 Jun 2027. Safest date: 12 May (6 days to spare, centred in the window).',
    );
    expect(v.detail).toContain('32 days after the window opens and 32 days before it closes');
    expect(v.tone).toBe('warn');
    expect(v.summary).toContain('Planning aid only');
    expect(v.summary).toContain(SITE_DISCLAIMER);
    expect(v.summary).toContain(`${DIA_DIFFERENCE_HEADING} ${DIA_DIFFERENCE_TEXT}`);
  });

  it('reports the earliest later date when nothing qualifies in range', () => {
    const s = { ...exampleState(), settings: { ...exampleState().settings, months: 12 as const } };
    const trimmed = { ...s, residenceStart: '2026-06-01', trips: [] };
    const v = buildVerdict(analyze(trimmed, TODAY)!);
    expect(v.tone).toBe('bad');
    expect(v.headline).toMatch(/^(Not eligible yet\. Earliest date: .+\.|No eligible date found)/);
  });
});
