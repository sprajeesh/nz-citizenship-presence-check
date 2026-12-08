import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clearRemembered,
  isRemembering,
  loadRemembered,
  readHash,
  saveRemembered,
  writeHash,
} from './storage';
import { exampleState } from './state';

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

describe('remember on this device', () => {
  it('is off by default and stores nothing', () => {
    expect(isRemembering()).toBe(false);
    expect(loadRemembered()).toBeNull();
  });

  it('saves, loads and clears', () => {
    saveRemembered(exampleState());
    expect(isRemembering()).toBe(true);
    expect(loadRemembered()).toEqual(exampleState());
    clearRemembered();
    expect(isRemembering()).toBe(false);
    expect(loadRemembered()).toBeNull();
  });

  it('survives localStorage throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => saveRemembered(exampleState())).not.toThrow();
    expect(loadRemembered()).toBeNull();
    expect(isRemembering()).toBe(false);
  });
});
