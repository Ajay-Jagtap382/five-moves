import { describe, expect, it } from 'vitest';
import { fullest, moved, owner, USERS } from '../src/engine/ring';
import { LEVELS } from '../src/levels';
import { price } from '../src/levels/stage5/map';

describe('the ring keeps what level 5.3 says', () => {
  it('almost everybody moves with mod, few on a ring, and always to the new machine', () => {
    expect(moved('mod4', 'mod5')).toBe(16);
    expect(USERS.filter((u) => owner('mod4', u) === owner('mod5', u))).toEqual([1, 2, 3, 20]);
    for (const kind of ['ring', 'many'] as const) {
      expect(moved(`${kind}4`, `${kind}5`)).toBeLessThanOrEqual(5);
      for (const u of USERS)
        if (owner(`${kind}4`, u) !== owner(`${kind}5`, u)) expect(owner(`${kind}5`, u)).toBe('E');
    }
  });
  it('one place each is uneven, many places are not', () => {
    expect(USERS.filter((u) => owner('ring5', u) === 'C').length).toBe(fullest('ring5'));
    expect(fullest('ring5')).toBeGreaterThan(6);
    expect(fullest('many5')).toBeLessThanOrEqual(6);
  });
});

it('the price list of stage 5', () => {
  expect(price({})).toBe(7);
  expect(price({ copies: 2 })).toBe(15);
  expect(price({ queue: true, worker: true })).toBe(9);
  expect(price({ jobs: true, worker: true })).toBe(8);
  expect(price({ servers: 2 })).toBe(10);
});

it('no design with coins costs too much when it is right', () => {
  for (const level of LEVELS)
    for (const step of level.steps) {
      if (step.type !== 'design' || !step.design.coins) continue;
      const { facts, coins } = step.design;
      const good = Object.fromEntries(facts.map((f) => [f.id, f.good]));
      expect(coins.count(good), `${level.id} ${step.design.title}`).toBeLessThanOrEqual(coins.limit);
      for (const f of facts)
        for (const also of f.alsoGood ?? [])
          expect(coins.count({ ...good, [f.id]: also }), `${level.id} ${also}`).toBeLessThanOrEqual(
            coins.limit,
          );
    }
});
