import { describe, expect, it } from 'vitest';
import { analyze } from './analysis';
import { buildDashboard } from './dashboard';
import { buildExplanation } from './explanation';
import { exampleState } from '@/lib/testState';

const explain = (patch: Partial<ReturnType<typeof exampleState>['settings']> = {}) => {
  const s = exampleState();
  s.settings = { ...s.settings, ...patch };
  const a = analyze(s, '2026-12-08')!;
  return buildExplanation(s, a, buildDashboard(s, a));
};
const text = (e: ReturnType<typeof explain>) => e.steps.map((s) => s.body).join(' ');

describe('buildExplanation', () => {
  it('states the residence start, earliest date and rolling periods', () => {
    const t = text(explain());
    expect(t).toMatch(/5 April 2019/);
    expect(t).toMatch(/10 April 2027/);
    expect(t).toMatch(/rolling years/);
    expect(t).toMatch(/1 planned trip/);
  });
  it('describes the day-counting setting in use', () => {
    expect(text(explain())).toMatch(/Strict counting is off/);
    expect(text(explain({ strictCounting: true }))).toMatch(/Strict counting is on/);
  });
  it('describes the buffer, and says it is not official', () => {
    expect(text(explain())).toMatch(/No safety buffer is set/);
    expect(text(explain({ buffer: 5 }))).toMatch(/5 days.*not an official requirement/);
  });
  it('lists the trips and what was used', () => {
    const e = explain();
    expect(e.trips).toHaveLength(4);
    expect(e.trips.every((t) => t.included)).toBe(true);
    expect(e.trips[3]!.planned).toBe(true);
  });
});
