import { describe, expect, it } from 'vitest';
import { PLACES } from '../src/art/Scene';
import type { Stage } from '../src/art/Stage';
import { goodDesign } from '../src/engine/judge';
import { goOn, raceStart } from '../src/engine/RaceView';
import type { Design, Play, RaceStep, WorkStep } from '../src/engine/types';
import { LEVELS } from '../src/levels';

const steps = LEVELS.flatMap((l) => l.steps.map((step) => ({ name: `${l.id} ${step.type}`, step })));

describe.each(steps.filter((s): s is { name: string; step: RaceStep } => s.step.type === 'race'))(
  'race: $name $step.title',
  ({ step }) => {
    it('the way that we show gets there', () => {
      const end = step.way.reduce((s, w) => goOn(step, s, w), raceStart(step)).end;
      expect(end?.ok).toBe(true);
    });
    it('every order of lines ends, and never without a word', () => {
      let good = 0;
      let bad = 0;
      const walk = (s: ReturnType<typeof raceStart>, depth: number) => {
        expect(depth).toBeLessThan(12);
        if (s.end) {
          expect(s.end.says.length).toBeGreaterThan(10);
          if (s.end.ok) good++;
          else bad++;
          return;
        }
        for (const w of [0, 1]) {
          const next = goOn(step, s, w);
          const same = next === s || (next.at[w] === s.at[w] && s.waits[w]);
          if (!same) walk(next, depth + 1);
        }
      };
      walk(raceStart(step), 0);
      expect(good).toBeGreaterThan(0);
      // With something to find, there must also be ways that don't find it, and a hint.
      if (step.hint) expect(bad).toBeGreaterThan(0);
      else expect(bad).toBe(0);
    });
  },
);

describe.each(steps.filter((s): s is { name: string; step: WorkStep } => s.step.type === 'work'))(
  'Java file: $name $step.title',
  ({ step }) => {
    it('prints the word that the game waits for, and doesn’t show it', () => {
      expect(step.file).toContain(`Check.end("${[...step.word].reverse().join('')}")`);
      expect(step.file).not.toContain(step.word);
      expect(step.file).toContain('==== your part ====');
      expect(step.answer.length).toBeGreaterThan(100);
    });
  },
);

/** Every play may only touch what is in its picture. */
describe('plays find their people', () => {
  const check = async (place: keyof typeof PLACES, play: Play | undefined, what: string) => {
    if (!play) return;
    const html = PLACES[place]();
    const need = (ids: string | string[]) => {
      for (const id of [ids].flat())
        expect(new RegExp(`id="${id}"`).test(html), `${what}: “${id}” in ${place}`).toBe(true);
    };
    const stage = new Proxy({} as Stage, {
      get: (_, name) => {
        if (name === 'wait') return () => Promise.resolve(true);
        if (name === 'show' || name === 'hide') return (...ids: string[]) => need(ids);
        if (['move', 'pose', 'turn', 'bump', 'say', 'text'].includes(String(name)))
          return (ids: string | string[]) => need(ids);
        return () => undefined;
      },
    });
    await play(stage);
  };
  const design = async (place: keyof typeof PLACES, d: Design, what: string) => {
    const here = d.place ?? place;
    await check(here, d.setup, what);
    await check(here, d.picture?.(goodDesign(d)), what);
    for (const w of d.waves) await check(here, w.play, what);
    for (const f of d.facts) for (const x of Object.values(f.wrong)) await check(here, x.play, what);
    if (d.again) await design(here, d.again, what + ' again');
  };
  it.each(LEVELS)('$id $title', async (level) => {
    for (const s of level.steps) {
      await check(level.place, s.setup, s.type);
      if (s.type === 'design') await design(level.place, s.design, 'design');
      if (s.type === 'write' || s.type === 'code') await check(level.place, s.play, s.type);
      if (s.type === 'follow') for (const x of s.stops) await check(level.place, x.play, 'follow');
      if (s.type === 'pick') for (const x of s.options) await check(level.place, x.play, 'pick');
    }
    await design(level.place, level.twin, 'twin');
  });
});
