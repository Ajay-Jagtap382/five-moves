import { describe, expect, it } from 'vitest';
import { checkLine } from '../src/engine/java';
import { NOBODY, goodDesign, judge, placesFor } from '../src/engine/judge';
import type { Design, WriteStep } from '../src/engine/types';
import { LEVELS } from '../src/levels';

const designs: { name: string; design: Design; small: boolean }[] = [];
for (const level of LEVELS) {
  for (const step of level.steps) {
    if (step.type !== 'design') continue;
    designs.push({ name: `${level.id} ${step.design.title}`, design: step.design, small: true });
    if (step.design.again)
      designs.push({
        name: `${level.id} again: ${step.design.again.title}`,
        design: step.design.again,
        small: false,
      });
  }
  designs.push({
    name: `${level.id} twin: ${level.twin.title}`,
    design: level.twin,
    small: !LEVELS.some((l) => l.steps.some((s) => s.type === 'design' && s.design.again === level.twin)),
  });
}

describe.each(designs)('$name', ({ design, small }) => {
  const good = goodDesign(design);

  it('the good answer holds', () => {
    expect(judge(design, good)).toEqual([]);
  });

  it('every other right answer holds too', () => {
    for (const fact of design.facts)
      for (const place of fact.alsoGood ?? [])
        expect(judge(design, { ...good, [fact.id]: place })).toEqual([]);
  });

  it('every single wrong place breaks a test that exists, and can be explained', () => {
    for (const fact of design.facts) {
      for (const place of placesFor(design, fact.id)) {
        if (place === fact.good || fact.alsoGood?.includes(place)) continue;
        if (place === NOBODY.id && !design.facts.some((f) => f.good === NOBODY.id)) continue;
        // Where any class may take any role, an empty class is as good as the one we used.
        if (design.judge && !Object.values(good).includes(place)) continue;
        const failures = judge(design, { ...good, [fact.id]: place });
        expect(failures.length, `${fact.label} on ${place}`).toBeGreaterThan(0);
        for (const f of failures) {
          expect(design.waves[f.wave], f.see).toBeDefined();
          expect(design.facts.some((x) => x.id === f.fact)).toBe(true);
          expect(f.see.length).toBeGreaterThan(5);
          expect(f.why.length).toBeGreaterThan(5);
        }
      }
    }
  });

  it('every fact has a hint, and one smaller problem with one right answer', () => {
    for (const fact of design.facts) {
      expect(fact.hint.length, fact.label).toBeGreaterThan(5);
      if (small) expect(fact.smaller.options.filter((o) => o.right).length, fact.label).toBe(1);
    }
  });

  it('has something to say in the end', () => {
    expect(design.say.length).toBeGreaterThan(1);
    expect(design.say.some((l) => l.move === 'Explain')).toBe(true);
  });
});

/** Tries every way to fill a board, up to a limit. Nothing may be left without a reply. */
describe('all fillings', () => {
  it.each(designs)('$name', ({ design }) => {
    const places = design.facts.map((f) =>
      placesFor(design, f.id).filter(
        (p) => p !== NOBODY.id || design.facts.some((x) => x.good === NOBODY.id),
      ),
    );
    const total = places.reduce((n, p) => n * p.length, 1);
    const step = Math.max(1, Math.floor(total / 5000));
    let held = 0;
    for (let n = 0; n < total; n += step) {
      let rest = n;
      const placed = Object.fromEntries(
        design.facts.map((f, i) => {
          const place = places[i][rest % places[i].length];
          rest = Math.floor(rest / places[i].length);
          return [f.id, place];
        }),
      );
      const failures = judge(design, placed);
      if (!failures.length) held++;
      for (const f of failures) expect(design.waves[f.wave]).toBeDefined();
    }
    expect(held).toBeLessThan(Math.max(3, total / step / 2));
  });
});

const lines = LEVELS.flatMap((l) =>
  l.steps
    .filter((s): s is WriteStep => s.type === 'write')
    .map((step) => ({ name: `${l.id} ${step.title}`, step })),
);
describe.each(lines)('Java line: $name', ({ step }) => {
  it('takes our own answer, with odd spaces too', () => {
    expect(checkLine(step, step.answer).ok).toBe(true);
    expect(checkLine(step, '  ' + step.answer.replace(/([(){};=])/g, ' $1 ')).ok).toBe(true);
  });
  it('does not take a line without its semicolon or brace, and says so', () => {
    const without = checkLine(step, step.answer.replace(/[;{]\s*\}?$/, ''));
    if (!step.answer.endsWith('{')) expect(without.ok).toBe(false);
  });
  it('does not take an empty or unrelated line', () => {
    expect(checkLine(step, 'x').ok).toBe(false);
    expect(checkLine(step, 'int a = 1;').ok).toBe(false);
  });
});

describe('questions', () => {
  it('have one right option, and a reply to each wrong one', () => {
    for (const level of LEVELS) {
      for (const step of level.steps) {
        const sets =
          step.type === 'pick'
            ? [step.options]
            : step.type === 'code'
              ? step.gaps.map((g) => g.options)
              : step.type === 'follow'
                ? step.stops.map((s) => s.options)
                : [];
        for (const options of sets) {
          expect(options.filter((o) => o.right).length, level.id).toBe(1);
          for (const o of options) if (!o.right) expect(o.says, level.id).toBeTruthy();
        }
        if (step.type === 'code')
          expect([...step.code.matchAll(/\[\[(\d)\]\]/g)].map((m) => +m[1])).toEqual(
            step.gaps.map((_, i) => i),
          );
      }
    }
  });
});
