import { describe, expect, it } from 'vitest';
import { previewImport } from './importPreview';
import { parseTrips } from './paste';

const existing = [{ id: 'x', left: '2022-03-12', returned: '2022-05-21', planned: false }];
const run = (text: string, capacity = 10) => previewImport(parseTrips(text), existing, capacity);

describe('previewImport', () => {
  it('marks new, invalid, duplicate and overlapping rows with reasons', () => {
    const rows = run(
      [
        '2023-02-07, 2023-08-14',
        'rubbish',
        '12 Mar 2022, 21 May 2022',
        '2022-04-01, 2022-04-10',
        '2023-06-01, 2023-06-05',
        '2023-02-07, 2023-08-14',
      ].join('\n'),
    );
    expect(rows.map((r) => r.status)).toEqual([
      'new',
      'invalid',
      'duplicate',
      'overlap',
      'overlap',
      'duplicate',
    ]);
    expect(rows[3]?.message).toBe('Overlaps your trip from 12 Mar 2022 to 21 May 2022.');
    expect(rows[4]?.message).toMatch(/Overlaps line 1/);
    expect(rows[5]?.message).toMatch(/Same dates as line 1/);
  });

  it('keeps reversed dates as invalid', () => {
    expect(run('2023-05-01, 2023-04-01')[0]?.status).toBe('invalid');
  });

  it('stops at capacity and says so', () => {
    const rows = run('2023-01-01, 2023-01-05\n2023-02-01, 2023-02-05', 1);
    expect(rows.map((r) => r.status)).toEqual(['new', 'limit']);
  });

  it('lets trips that only touch coexist', () => {
    expect(run('2022-05-21, 2022-06-01')[0]?.status).toBe('new');
  });
});
