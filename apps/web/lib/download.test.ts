import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadText } from './download';

afterEach(() => vi.restoreAllMocks());

describe('downloadText', () => {
  it('clicks a temporary link with the file name and cleans up', () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    expect(downloadText('a.json', '{}')).toBe(true);
    expect(click).toHaveBeenCalledOnce();
    expect(click.mock.contexts[0]).toHaveProperty('download', 'a.json');
    expect(document.querySelector('a[download]')).toBeNull();
  });

  it('returns false when the browser refuses', () => {
    URL.createObjectURL = vi.fn(() => {
      throw new Error('no');
    });
    expect(downloadText('a.json', '{}')).toBe(false);
  });
});
