import { describe, expect, it } from 'vitest';
import {
  BACKUP_VERSION,
  MAX_BACKUP_BYTES,
  backupFilename,
  buildBackup,
  parseBackup,
} from './backup';
import { emptyState } from './state';
import { exampleState } from '@/lib/testState';

const NOW = new Date('2026-12-15T01:02:03.000Z');

function good() {
  const r = buildBackup(exampleState(), NOW);
  if (!r.ok) throw new Error('expected a backup');
  return JSON.parse(r.json) as Record<string, unknown>;
}
const text = (o: unknown) => JSON.stringify(o);
const errorsOf = (o: unknown) => {
  const r = parseBackup(typeof o === 'string' ? o : text(o));
  if (r.ok) throw new Error('expected rejection');
  return r.errors.join(' | ');
};

describe('buildBackup', () => {
  it('exports a versioned document with only restorable data', () => {
    const doc = good();
    expect(doc).toMatchObject({
      app: 'kiwi-citizen-planner',
      kind: 'backup',
      version: BACKUP_VERSION,
      exportedAt: '2026-12-15T01:02:03.000Z',
    });
    expect(Object.keys(doc).sort()).toEqual(
      ['app', 'exportedAt', 'kind', 'residenceStart', 'settings', 'trips', 'version'].sort(),
    );
    expect((doc.trips as unknown[])[0]).not.toHaveProperty('id');
  });

  it('produces valid JSON that restores to the same plan', () => {
    const r = buildBackup(exampleState(), NOW);
    expect(r.ok).toBe(true);
    const parsed = parseBackup(r.ok ? r.json : '');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const before = exampleState();
    expect(parsed.backup.state.residenceStart).toBe(before.residenceStart);
    expect(parsed.backup.state.settings).toEqual(before.settings);
    expect(
      parsed.backup.state.trips.map(({ left, returned, planned }) => ({ left, returned, planned })),
    ).toEqual(before.trips.map(({ left, returned, planned }) => ({ left, returned, planned })));
    expect(parsed.backup.planned).toBe(1);
  });

  it('skips blank rows but refuses while a trip has a problem', () => {
    const blank = { ...emptyState(), trips: [{ id: 'a', left: '', returned: '', planned: false }] };
    const r = buildBackup(blank, NOW);
    expect(r.ok && JSON.parse(r.json).trips).toEqual([]);
    const bad = {
      ...emptyState(),
      trips: [{ id: 'a', left: '2022-01-01', returned: '', planned: false }],
    };
    const refused = buildBackup(bad, NOW);
    expect(refused).toEqual({
      ok: false,
      message: expect.stringContaining('1 trip has a problem'),
    });
  });

  it('refuses to export a plan that restore would reject', () => {
    const r = buildBackup({ ...emptyState(), residenceStart: '1800-01-01' }, NOW);
    expect(r).toEqual({ ok: false, message: expect.stringContaining('outside') });
  });

  it('names the file by date only', () => {
    expect(backupFilename('2026-12-15')).toBe('kiwi-citizen-planner-backup-2026-12-15.json');
  });
});

describe('parseBackup', () => {
  it('accepts an empty plan', () => {
    const doc = { ...good(), residenceStart: '', trips: [] };
    expect(parseBackup(text(doc)).ok).toBe(true);
  });

  it('rejects malformed and foreign files', () => {
    expect(errorsOf('{nope')).toMatch(/not valid JSON/);
    expect(errorsOf('[]')).toMatch(/not a Kiwi Citizen Planner backup/);
    expect(errorsOf({ app: 'other', kind: 'backup' })).toMatch(/not a Kiwi Citizen Planner backup/);
    expect(errorsOf('"x"')).toMatch(/not a Kiwi Citizen Planner backup/);
  });

  it('rejects oversized input without parsing it', () => {
    expect(errorsOf(' '.repeat(MAX_BACKUP_BYTES + 1))).toMatch(/too large/);
  });

  it('rejects unsupported versions with a useful message', () => {
    expect(errorsOf({ ...good(), version: 99 })).toMatch(/newer version.*format 99/);
    expect(errorsOf({ ...good(), version: 0 })).toMatch(/no valid version/);
    expect(errorsOf({ ...good(), version: '1' })).toMatch(/no valid version/);
  });

  it('rejects invalid dates and reversed trips', () => {
    const doc = good();
    expect(errorsOf({ ...doc, residenceStart: '2022-02-31' })).toMatch(/real calendar date/);
    expect(errorsOf({ ...doc, residenceStart: 'yesterday' })).toMatch(/YYYY-MM-DD/);
    expect(errorsOf({ ...doc, residenceStart: '1800-01-01' })).toMatch(/outside/);
    expect(
      errorsOf({ ...doc, trips: [{ left: '2022-03-05', returned: '2022-03-01', planned: false }] }),
    ).toMatch(/Trip 1: the return date is before/);
    expect(errorsOf({ ...doc, trips: [{ left: '2022-13-01', returned: '2022-03-01' }] })).toMatch(
      /Trip 1: the departure date is not a real/,
    );
  });

  it('rejects duplicate and overlapping trips and says which', () => {
    const doc = good();
    const a = { left: '2022-03-01', returned: '2022-03-10', planned: false };
    expect(errorsOf({ ...doc, trips: [a, a] })).toMatch(/Trip 2 .* duplicates another trip/);
    expect(
      errorsOf({
        ...doc,
        trips: [a, { left: '2022-03-05', returned: '2022-03-20', planned: false }],
      }),
    ).toMatch(/Trip 2 .* overlaps another trip/);
    // Touching is not overlapping, as for trips added by hand.
    expect(
      parseBackup(
        text({ ...doc, trips: [a, { left: '2022-03-10', returned: '2022-03-20', planned: true }] }),
      ).ok,
    ).toBe(true);
  });

  it('rejects bad settings, unknown fields and too many trips', () => {
    const doc = good();
    expect(
      errorsOf({ ...doc, settings: { strictCounting: false, buffer: 20, months: 24 } }),
    ).toMatch(/settings are not valid/);
    expect(
      errorsOf({ ...doc, settings: { strictCounting: false, buffer: 0, months: 18 } }),
    ).toMatch(/settings are not valid/);
    expect(errorsOf({ ...doc, settings: undefined })).toMatch(/settings are missing/);
    expect(errorsOf({ ...doc, extra: 1 })).toMatch(/not recognise/);
    expect(
      errorsOf({ ...doc, trips: [{ left: '2022-01-01', returned: '2022-01-02', x: 1 }] }),
    ).toMatch(/Trip 1 is not in the expected format/);
    const many = Array.from({ length: 101 }, (_, i) => ({
      left: `2020-01-${String((i % 28) + 1).padStart(2, '0')}`,
      returned: `2020-01-${String((i % 28) + 1).padStart(2, '0')}`,
    }));
    expect(errorsOf({ ...doc, trips: many })).toMatch(/more than the maximum/);
    expect(errorsOf({ ...doc, trips: 'nope' })).toMatch(/trip list is missing/);
  });

  it('caps the number of errors shown and never echoes file content', () => {
    const doc = good();
    const trips = Array.from({ length: 30 }, () => ({
      left: '<script>alert(1)</script>',
      returned: 'x',
    }));
    const msg = errorsOf({ ...doc, trips });
    expect(msg).toMatch(/and \d+ more/);
    expect(msg).not.toMatch(/script/);
  });

  it('shows the day a backup was made, and drops timestamps it cannot show', () => {
    const made = (exportedAt: string) => {
      const r = parseBackup(text({ ...good(), exportedAt }));
      return r.ok ? r.backup.exportedAt : 'rejected';
    };
    expect(made('2026-12-15T01:02:03.000Z')).toBe('2026-12-15');
    expect(made('+010000-01-01T00:00:00.000Z')).toBeNull();
    expect(made('whenever')).toBeNull();
  });

  it('does not accept ids from the file; restored trips get fresh ones', () => {
    const r = parseBackup(text(good()));
    expect(r.ok && r.backup.state.trips.every((t) => /^t[a-z0-9]+$/.test(t.id))).toBe(true);
  });
});
