import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  STORAGE_VERSION,
  clearRemembered,
  isRemembering,
  loadRemembered,
  readHash,
  saveRemembered,
  writeHash,
} from './storage';
import { encodeState } from './state';
import { exampleState } from '@/lib/testState';

afterEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

describe('URL hash', () => {
  it('round-trips state through the hash', () => {
    writeHash(exampleState());
    expect(window.location.hash.length).toBeGreaterThan(10);
    expect(readHash()).toEqual(exampleState());
  });

  it('clears the hash for null and ignores a bad hash', () => {
    writeHash(exampleState());
    writeHash(null);
    expect(window.location.hash).toBe('');
    window.location.hash = '#garbage';
    expect(readHash()).toBeNull();
  });
});

const KEY = 'kcp:state';
const quotaError = () => new DOMException('full', 'QuotaExceededError');

describe('remember on this device', () => {
  it('is off by default and stores nothing', () => {
    expect(isRemembering()).toBe(false);
    expect(loadRemembered()).toEqual({ status: 'off' });
  });

  it('saves, loads and clears', () => {
    expect(saveRemembered(exampleState())).toBe('ok');
    expect(isRemembering()).toBe(true);
    expect(loadRemembered()).toEqual({ status: 'ok', state: exampleState() });
    expect(clearRemembered()).toBe(true);
    expect(isRemembering()).toBe(false);
    expect(loadRemembered()).toEqual({ status: 'off' });
    expect(localStorage.length).toBe(0);
  });

  it('writes a versioned envelope', () => {
    saveRemembered(exampleState());
    expect(JSON.parse(localStorage.getItem(KEY) ?? '')).toEqual({
      v: STORAGE_VERSION,
      state: exampleState(),
    });
  });

  it('still reads the legacy compressed format', () => {
    localStorage.setItem('kcp:remember', '1');
    localStorage.setItem(KEY, encodeState(exampleState()));
    expect(loadRemembered()).toEqual({ status: 'ok', state: exampleState() });
  });

  it('reports remembered-but-empty', () => {
    localStorage.setItem('kcp:remember', '1');
    expect(loadRemembered()).toEqual({ status: 'empty' });
  });

  it.each([
    ['not JSON', '{oops'],
    ['wrong shape', JSON.stringify({ v: 1, state: { residenceStart: 5, trips: 'x' } })],
    ['unversioned object', JSON.stringify({ residenceStart: '', trips: [] })],
    ['garbage legacy value', 'not-a-plan'],
  ])('sets aside %s instead of discarding it', (_name, raw) => {
    localStorage.setItem('kcp:remember', '1');
    localStorage.setItem(KEY, raw);
    expect(loadRemembered()).toEqual({ status: 'unreadable', reason: 'damaged' });
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(localStorage.getItem('kcp:state:unreadable')).toBe(raw);
  });

  it('does not load a newer version, and keeps it', () => {
    const raw = JSON.stringify({ v: STORAGE_VERSION + 1, state: exampleState() });
    localStorage.setItem('kcp:remember', '1');
    localStorage.setItem(KEY, raw);
    expect(loadRemembered()).toEqual({ status: 'unreadable', reason: 'newer' });
    expect(localStorage.getItem('kcp:state:unreadable')).toBe(raw);
  });

  it('clearing also removes a set-aside copy', () => {
    localStorage.setItem('kcp:state:unreadable', 'x');
    expect(clearRemembered()).toBe(true);
    expect(localStorage.getItem('kcp:state:unreadable')).toBeNull();
  });

  it('reports quota errors and does not claim to remember', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw quotaError();
    });
    expect(saveRemembered(exampleState())).toBe('quota');
    expect(isRemembering()).toBe(false);
  });

  it('reports unavailable storage without throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(saveRemembered(exampleState())).toBe('unavailable');
    expect(loadRemembered()).toEqual({ status: 'unavailable' });
    expect(isRemembering()).toBe(false);
  });

  it('reports a failed clear when removal throws', () => {
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(clearRemembered()).toBe(false);
  });

  it('reports a failed clear when data is still there afterwards', () => {
    saveRemembered(exampleState());
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => undefined);
    expect(clearRemembered()).toBe(false);
  });
});
