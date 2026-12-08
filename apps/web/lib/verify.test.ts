import { describe, expect, it, vi } from 'vitest';
import { analyze } from './analysis';
import { exampleState } from './state';
import { fetchServerScan, matchesServer } from './verify';

const analysis = analyze(exampleState(), '2026-12-08')!;
const serverCopy = () => ({
  results: structuredClone(analysis.results),
  windows: structuredClone(analysis.windows),
});

describe('matchesServer', () => {
  it('accepts identical results', () => {
    expect(matchesServer(analysis, serverCopy())).toBe(true);
  });

  it('rejects a differing margin, window or length', () => {
    const margin = serverCopy();
    margin.results[100]!.margin += 1;
    expect(matchesServer(analysis, margin)).toBe(false);
    const windows = serverCopy();
    windows.windows[0]!.to = '2027-06-12';
    expect(matchesServer(analysis, windows)).toBe(false);
    const short = serverCopy();
    short.results.pop();
    expect(matchesServer(analysis, short)).toBe(false);
  });
});

describe('fetchServerScan', () => {
  it('posts the same input and range and returns the body', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, json: async () => serverCopy() });
    const out = await fetchServerScan(analysis, 3, fetchImpl as unknown as typeof fetch);
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toMatch(/\/api\/v1\/scan$/);
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({ from: '2026-12-08', to: '2028-12-08', minMargin: 3 });
    expect(body.input.residenceStart).toBe('2019-04-05');
    expect(matchesServer(analysis, out)).toBe(true);
  });

  it('throws on an error response', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 429 });
    await expect(
      fetchServerScan(analysis, 0, fetchImpl as unknown as typeof fetch),
    ).rejects.toThrow('429');
  });
});
