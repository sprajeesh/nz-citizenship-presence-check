import { describe, expect, it } from 'vitest';
import pkg from '../../../package.json';
import { GET } from './route';

describe('GET /api/health', () => {
  it('reports ok and the app version', async () => {
    const res = GET();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ ok: true, version: pkg.version });
  });
});
