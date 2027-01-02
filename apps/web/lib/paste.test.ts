import { describe, expect, it } from 'vitest';
import { parseDate, parseTrips } from './paste';

describe('parseDate', () => {
  it.each([
    ['2022-03-12', '2022-03-12'],
    ['12-03-2022', '2022-03-12'],
    ['12/03/2022', '2022-03-12'],
    ['1.2.2022', '2022-02-01'],
    ['12 Mar 2022', '2022-03-12'],
    ['12 March 2022', '2022-03-12'],
    ['5 sept 2022', '2022-09-05'],
    ['29 Feb 2024', '2024-02-29'],
  ])('reads %s', (input, expected) => {
    expect(parseDate(input)).toBe(expected);
  });

  it.each(['', 'tomorrow', '31/02/2022', '29 Feb 2023', '12 Foo 2022', '12-03-22', '2022-13-01'])(
    'rejects %j',
    (input) => {
      expect(parseDate(input)).toBeNull();
    },
  );
});

describe('parseTrips', () => {
  it('reads "12 Mar 2022, 21 May 2022" lines', () => {
    const rows = parseTrips('12 Mar 2022, 21 May 2022\n07 Feb 2023, 14 Aug 2023');
    expect(rows.map((r) => [r.left, r.returned, r.error])).toEqual([
      ['2022-03-12', '2022-05-21', undefined],
      ['2023-02-07', '2023-08-14', undefined],
    ]);
  });

  it('reads CSV with a header, tabs, semicolons, "to" and arrows', () => {
    const rows = parseTrips(
      [
        'left,returned',
        '2022-03-12,2022-05-21',
        '2023-02-07\t2023-08-14',
        '12/03/2024;21/03/2024',
        '1 Jan 2025 to 9 Jan 2025',
        '1-2-2026 → 5-2-2026',
      ].join('\n'),
    );
    expect(rows).toHaveLength(5);
    expect(rows.every((r) => !r.error)).toBe(true);
    expect(rows[2]).toMatchObject({ left: '2024-03-12', returned: '2024-03-21' });
  });

  it('skips blank lines but keeps original line numbers', () => {
    const rows = parseTrips('\n12 Mar 2022, 21 May 2022\n\nnonsense');
    expect(rows.map((r) => r.line)).toEqual([2, 4]);
    expect(rows[1]?.error).toMatch(/Expected two dates/);
  });

  it('reports unreadable and reversed dates per row', () => {
    const rows = parseTrips('12 Mar 2022, someday\n21 May 2022, 12 Mar 2022');
    expect(rows[0]?.error).toBe('Could not read the second date.');
    expect(rows[1]?.error).toMatch(/before the departure/);
  });

  it('returns nothing for empty input', () => {
    expect(parseTrips('  \n ')).toEqual([]);
  });
});

describe('parseDate: year typos', () => {
  it('rejects years outside the supported range', () => {
    expect(parseDate('01/01/0202')).toBeNull();
    expect(parseDate('01/01/9999')).toBeNull();
    expect(parseDate('01/01/1900')).toBe('1900-01-01');
    expect(parseDate('31/12/2200')).toBe('2200-12-31');
  });
});
