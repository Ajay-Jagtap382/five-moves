import { describe, expect, it } from 'vitest';
import { goodDesign, judge } from '../src/engine/judge';
import { work } from '../src/engine/numbers';
import type { Design, SearchStep, SumStep } from '../src/engine/types';
import { LEVELS } from '../src/levels';

describe('small sums', () => {
  it.each([
    ['1,000,000 / 86400', 11.574],
    ['10,00,000÷86400', 11.574],
    ['24 x 60 x 60', 86400],
    ['2000 / 600', 3.333],
    ['2 + 3 * 4 - 1', 13],
    ['12', 12],
    ['1.5', 1.5],
  ])('%s', (text, value) => expect(work(text)).toBeCloseTo(value, 2));
  it.each(['', 'ten', '5 /', '/ 5', '1 / 0', 'alert(1)'])('not a sum: “%s”', (text) =>
    expect(work(text)).toBeUndefined(),
  );
});

const steps = LEVELS.flatMap((l) => l.steps);
it('every sum takes its own answer, and has something to say on both sides', () => {
  for (const step of steps.filter((s): s is SumStep => s.type === 'sum'))
    for (const s of step.sums) {
      expect(s.answer).toBeGreaterThan(0);
      expect(s.near).toBeGreaterThan(0);
      expect(Math.min(s.low.length, s.high.length, s.means.length)).toBeGreaterThan(10);
    }
});
it('a deck has the card, once, and sorted means sorted', () => {
  for (const s of steps.filter((s): s is SearchStep => s.type === 'search')) {
    expect(new Set(s.names).size).toBe(31);
    expect(s.names).toContain(s.find);
    expect([...s.names].sort().join() === s.names.join()).toBe(s.sorted);
  }
});

const paid: Design[] = LEVELS.flatMap((l) => [
  ...l.steps.flatMap((s) =>
    s.type === 'design' ? [s.design, ...(s.design.again ? [s.design.again] : [])] : [],
  ),
  l.twin,
]).filter((d) => d.coins);
describe.each(paid)('coins: $title', (d) => {
  it('the good design can be paid, and so can every other one that holds', () => {
    const good = goodDesign(d);
    expect(d.coins!.count(good)).toBeLessThanOrEqual(d.coins!.limit);
    const all = d.facts.reduce<Record<string, string>[]>(
      (sets, f) => sets.flatMap((s) => f.choices!.map((c) => ({ ...s, [f.id]: c.id }))),
      [{}],
    );
    for (const placed of all)
      if (!judge(d, placed).length) expect(d.coins!.count(placed)).toBeLessThanOrEqual(d.coins!.limit);
  });
  it('counts before anything is chosen', () => expect(d.coins!.count({})).toBeGreaterThan(0));
});
