import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STATIC_HEADERS, buildCsp, makeNonce } from './security';

describe('buildCsp', () => {
  const csp = buildCsp('abc123');

  it('requires the nonce for scripts and never allows unsafe-inline scripts', () => {
    const script = csp.split('; ').find((d) => d.startsWith('script-src')) ?? '';
    expect(script).toContain(`'nonce-abc123'`);
    expect(script).not.toContain('unsafe-inline');
    expect(script).not.toContain('unsafe-eval');
  });

  it('locks down framing, plugins, base and form targets', () => {
    for (const d of [
      `frame-ancestors 'none'`,
      `object-src 'none'`,
      `base-uri 'self'`,
      `form-action 'self'`,
    ])
      expect(csp).toContain(d);
  });

  it('only allows inline style attributes, not style elements', () => {
    expect(csp).toContain(`style-src 'self';`);
    expect(csp).toContain(`style-src-attr 'unsafe-inline'`);
  });

  it('upgrades insecure requests in production only', () => {
    expect(csp).toContain('upgrade-insecure-requests');
    const dev = buildCsp('abc123', true);
    expect(dev).not.toContain('upgrade-insecure-requests');
    expect(dev).toContain(`'unsafe-eval'`);
    expect(dev).toContain(`style-src 'self' 'unsafe-inline'`);
  });
});

describe('makeNonce', () => {
  it('is unique per call', () => {
    expect(makeNonce()).not.toBe(makeNonce());
  });
});

describe('public/_headers', () => {
  const file = readFileSync(join(process.cwd(), 'public/_headers'), 'utf8');

  it.each(Object.entries(STATIC_HEADERS))('mirrors %s', (name, value) => {
    expect(file).toContain(`${name}: ${value}`);
  });
});
