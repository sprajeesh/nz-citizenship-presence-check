import { describe, expect, it } from 'vitest';
import { FAQ_GROUPS } from './faq';

describe('FAQ_GROUPS', () => {
  it('has unique ids and non-empty text', () => {
    const ids = FAQ_GROUPS.flatMap((g) => [g.id, ...g.items.map((i) => i.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of FAQ_GROUPS.flatMap((g) => g.items)) {
      expect(item.question.trim()).not.toBe('');
      expect(item.answer.trim()).not.toBe('');
    }
  });
});
