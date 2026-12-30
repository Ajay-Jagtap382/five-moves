import type { Design, Failure, Placed, Play } from './types';

const ASIDE = 'aside';
/** The place for facts that nobody needs. Every board has it. */
export const NOBODY = { id: ASIDE, name: 'Nobody needs it', note: '' };

/** Every way in which this design breaks, the earliest test first. Empty means it holds. */
export function judge(design: Design, placed: Placed): Failure[] {
  if (design.judge) return [...design.judge(placed)].sort((a, b) => a.wave - b.wave);
  const failures: Failure[] = [];
  for (const fact of design.facts) {
    const place = placed[fact.id];
    if (place === undefined || place === fact.good || fact.alsoGood?.includes(place)) continue;
    const fail = fact.wrong[place] ?? fact.wrong['*'];
    if (!fail) throw new Error(`No reply for "${fact.label}" on ${place}`);
    failures.push({ ...fail, fact: fact.id });
  }
  return failures.sort((a, b) => a.wave - b.wave);
}

/** The failures that the first broken test shows. */
export function firstBroken(failures: Failure[]): Failure[] {
  return failures.filter((f) => f.wave === failures[0].wave);
}

/** One good way to fill the design. */
export function goodDesign(design: Design): Placed {
  return Object.fromEntries(design.facts.map((f) => [f.id, f.good]));
}

/** Where a fact may go: its own choices, or the cards and "nobody needs it". */
export function placesFor(design: Design, factId: string) {
  const fact = design.facts.find((f) => f.id === factId)!;
  if (fact.choices) return fact.choices.map((c) => c.id);
  return [...design.cards!.map((c) => c.id), ASIDE];
}

/** What happens before a test: the scene as the level wants it, then the parts that were chosen. */
export const opening =
  (design: Design, placed: Placed = {}): Play =>
  async (stage) => {
    await design.picture?.(placed)(stage);
    await design.setup?.(stage);
  };
