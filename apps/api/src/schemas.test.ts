import { describe, expect, it } from 'vitest';
import { ProblemError, parseBody } from './problem';
import { evaluateBody, scanBody } from './schemas';

const input = { residenceStart: '2019-04-05', trips: [] };

function errorsOf(schema: Parameters<typeof parseBody>[0], body: unknown) {
  try {
    parseBody(schema, body);
  } catch (e) {
    if (e instanceof ProblemError) return e.errors?.map((x) => x.path) ?? [];
    throw e;
  }
  return null;
}

describe('evaluateBody', () => {
  it('accepts a valid body', () => {
    expect(errorsOf(evaluateBody, { input, applicationDate: '2027-05-01' })).toBeNull();
  });

  it.each([
    ['bad date format', { input, applicationDate: '01-05-2027' }, 'applicationDate'],
    ['impossible date', { input, applicationDate: '2027-02-30' }, 'applicationDate'],
    ['date out of range', { input, applicationDate: '3000-01-01' }, 'applicationDate'],
    [
      'return before departure',
      {
        input: { ...input, trips: [{ id: 'a', left: '2022-02-02', returned: '2022-02-01' }] },
        applicationDate: '2027-05-01',
      },
      'input.trips.0.returned',
    ],
    ['unknown field', { input: { ...input, extra: 1 }, applicationDate: '2027-05-01' }, 'input'],
  ])('rejects %s', (_name, body, path) => {
    expect(errorsOf(evaluateBody, body)).toContain(path);
  });

  it('rejects more than 100 trips', () => {
    const trips = Array.from({ length: 101 }, (_, i) => ({
      id: `t${i}`,
      left: '2022-01-01',
      returned: '2022-01-02',
    }));
    expect(
      errorsOf(evaluateBody, { input: { ...input, trips }, applicationDate: '2027-05-01' }),
    ).toContain('input.trips');
  });
});

describe('scanBody', () => {
  it('defaults minMargin to 0', () => {
    expect(parseBody(scanBody, { input, from: '2027-01-01', to: '2027-02-01' }).minMargin).toBe(0);
  });

  it('caps the range at five years', () => {
    expect(errorsOf(scanBody, { input, from: '2027-01-01', to: '2032-01-01' })).toBeNull();
    expect(errorsOf(scanBody, { input, from: '2027-01-01', to: '2032-01-02' })).toContain('to');
  });

  it('rejects a reversed range', () => {
    expect(errorsOf(scanBody, { input, from: '2027-02-01', to: '2027-01-01' })).toContain('to');
  });
});
