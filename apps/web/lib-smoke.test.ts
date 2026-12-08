import { describe, expect, it } from 'vitest';

describe('test setup', () => {
  it('runs in jsdom with the @ alias', async () => {
    expect(typeof document).toBe('object');
    const core = await import('@kcp/domain');
    expect(core.REQUIRED_DAYS_TOTAL).toBe(1350);
  });
});
