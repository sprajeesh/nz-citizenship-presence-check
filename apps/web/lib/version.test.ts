import { describe, expect, it } from 'vitest';
import { formatVersion } from './version';

describe('formatVersion', () => {
  it('prefixes the version with v', () => {
    expect(formatVersion('1.2.3')).toBe('v1.2.3');
  });
});
