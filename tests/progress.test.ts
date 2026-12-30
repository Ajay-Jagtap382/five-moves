import { describe, expect, it } from 'vitest';
import { CHECK_AFTER, dayStart, emptyProgress, merge, nextCheck, parseProgress } from '../src/progress/model';
import type { LevelProgress, Progress } from '../src/progress/model';

let seed = 7;
const random = (n: number) => {
  seed = (seed * 48271) % 2147483647;
  return seed % n;
};
const anyLevel = (): LevelProgress => ({
  step: random(9),
  changed: 1000 + random(40),
  help: random(2) === 0,
  checks: Object.fromEntries(
    [0, 1, 2].filter(() => random(2)).map((i) => [i, { at: 1000 + random(40), alone: random(2) === 0 }]),
  ),
  ...(random(2) ? { done: 1000 + random(40) } : {}),
});
const anyProgress = (): Progress => ({
  version: 1,
  erased: random(6) === 0 ? 1000 + random(3) : 0,
  levels: Object.fromEntries(['1.1', '1.2', '1.3'].filter(() => random(3)).map((id) => [id, anyLevel()])),
  notes: Object.fromEntries(
    ['a', 'b']
      .filter(() => random(2))
      .map((id) => [id, { text: 't' + random(5), changed: 1000 + random(40) }]),
  ),
});

describe('joining two devices', () => {
  it('gives the same result in any order, and when it is done again', () => {
    for (let i = 0; i < 3000; i++) {
      const [a, b, c] = [anyProgress(), anyProgress(), anyProgress()];
      expect(merge(a, b)).toEqual(merge(b, a));
      expect(merge(merge(a, b), c)).toEqual(merge(a, merge(b, c)));
      expect(merge(merge(a, b), b)).toEqual(merge(a, b));
    }
  });

  it('an old phone never takes away a finished level', () => {
    const laptop = {
      ...emptyProgress(),
      levels: {
        '1.1': { step: 0, changed: 500, done: 500, help: false, checks: { 0: { at: 900, alone: true } } },
      },
    };
    const phone = {
      ...emptyProgress(),
      levels: { '1.1': { step: 3, changed: 950, help: true, checks: {} } },
    };
    const both = merge(phone, laptop).levels['1.1'];
    expect(both.done).toBe(500);
    expect(both.help).toBe(false);
    expect(both.checks[0].alone).toBe(true);
  });

  it('starting from zero wins over everything from before', () => {
    const old = { ...emptyProgress(), levels: { a: anyLevel() } };
    const zero = { ...emptyProgress(), erased: 20 };
    expect(merge(zero, old)).toEqual(zero);
    expect(merge(old, zero)).toEqual(zero);
  });
});

describe('when to ask again', () => {
  const at = (text: string) => new Date(text).getTime();
  const level = (extra: Partial<LevelProgress>): LevelProgress => ({
    step: 0,
    changed: 0,
    help: false,
    checks: {},
    ...extra,
  });

  it('the next morning, also after a late night', () => {
    expect(nextCheck(level({ done: at('2026-12-30T20:00') }))).toEqual({
      number: 0,
      due: at('2026-12-31T04:00'),
    });
    expect(nextCheck(level({ done: at('2026-12-30T01:30') }))!.due).toBe(at('2026-12-30T04:00'));
  });
  it('later each time it is passed alone, and the next day if not', () => {
    const done = at('2026-12-01T12:00');
    const first = at('2026-12-02T12:00');
    expect(nextCheck(level({ done, checks: { 0: { at: first, alone: true } } }))).toEqual({
      number: 1,
      due: dayStart(first, CHECK_AFTER[1]),
    });
    expect(nextCheck(level({ done, checks: { 0: { at: first, alone: false } } }))).toEqual({
      number: 0,
      due: dayStart(first, 1),
    });
  });
  it('never again after three times alone, and not before the level is done', () => {
    expect(
      nextCheck(
        level({
          done: 1,
          checks: { 0: { at: 1, alone: true }, 1: { at: 2, alone: true }, 2: { at: 3, alone: true } },
        }),
      ),
    ).toBeNull();
    expect(nextCheck(level({}))).toBeNull();
  });
});

describe('files', () => {
  it('reads what it wrote, and refuses the rest', () => {
    const p = anyProgress();
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    for (const bad of ['', '{}', 'null', '[]', '{"version":2}', '{"version":1,"levels":{"a":{}},"notes":{}}'])
      expect(parseProgress(bad)).toBeNull();
  });
});
