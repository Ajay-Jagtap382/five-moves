import { describe, expect, it } from 'vitest';
import { IDLE, QUESTIONS, ROOMS } from '../src/hall';
import { after, hasNumber, hasRequest, hasTable, holds, minutesOf, missing, newRound, pushes } from '../src/hall/round'; // prettier-ignore
import type { Phase, Round } from '../src/hall/round';
import { aboutClasses, aboutParts } from '../src/hall/rules';
import { TALKS } from '../src/hall/talks';
import { findLevel } from '../src/levels';

/** A round in which everything went well. */
const good = (id: string): Round => {
  const q = QUESTIONS.find((x) => x.id === id)!;
  return {
    ...newRound(id),
    tried: q.room === 'code' ? [] : q.attacks.map((a) => [a.options.findIndex((o) => !o.breaks)]),
    words: q.room === 'code' ? { first: q.first.word, late: q.late.word } : {},
    said: { board: [0, 1], change: [1, 2], push: [0, 1, 2] },
    grades: { Ask: 1, Follow: 1, Place: 2, Break: 1, Explain: 1 },
  };
};

describe.each(QUESTIONS.map((q) => [q.id, q] as const))('%s', (id, q) => {
  it('is complete', () => {
    expect(q.facts).toHaveLength(6);
    expect(new Set([...q.facts, ...IDLE].map((f) => f[0])).size).toBe(9);
    expect(q.deeper).toHaveLength(3);
    expect(q.ask).toMatch(/\.$/);
    const text = JSON.stringify({ ...q, java: '', first: '', late: '' });
    expect(text).not.toMatch(/undefined|  | ,|'|—|–/);
    // Every mark has its partner.
    for (const part of text.split('","')) expect((part.match(/`/g) ?? []).length % 2, part).toBe(0);
  });
  if (q.room !== 'code')
    it('each attack has designs that hold and designs that break', () => {
      for (const a of q.attacks) {
        expect(a.options.length).toBeGreaterThan(2);
        expect(a.options.some((o) => !o.breaks)).toBe(true);
        expect(a.options.some((o) => o.breaks)).toBe(true);
      }
    });
  else
    it('the files say the word only when all is green', () => {
      for (const task of [q.first, q.late]) {
        expect(task.file).toContain([...task.word].reverse().join(''));
        expect(task.file).not.toContain(task.word);
        expect(task.file).toContain('==== your part ====');
      }
    });
  it('goes from start to report, through every move', () => {
    const seen: Phase[] = ['start'];
    while (seen.at(-1) !== 'report') seen.push(after(q, seen.at(-1)!));
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen).toEqual(expect.arrayContaining(['ask', 'follow', 'place', 'push', 'explain', 'mark']));
  });
  it('counts only when everything holds', () => {
    expect(missing(q, good(id))).toEqual([]);
    expect(missing(q, newRound(id)).length).toBeGreaterThan(4);
    expect(missing(q, { ...good(id), grades: { ...good(id).grades, Ask: 0 } })).toHaveLength(1);
    expect(missing(q, { ...good(id), said: { ...good(id).said, push: [1] } })).toHaveLength(1);
  });
});

describe('a round', () => {
  it('a design that is changed once may hold', () => {
    const q = QUESTIONS.find((x) => x.id === 'hotel')!;
    if (q.room !== 'talk') throw new Error('hotel is a talk');
    const bad = q.attacks[0].options.findIndex((o) => o.breaks);
    const right = q.attacks[0].options.findIndex((o) => !o.breaks);
    expect(holds(q, { ...newRound('hotel'), tried: [[bad]] }, 0)).toBe(false);
    expect(holds(q, { ...newRound('hotel'), tried: [[bad, right]] }, 0)).toBe(true);
    expect(holds(q, newRound('hotel'), 0)).toBe(false);
  });
  it('sees if a number, a request and a table are there', () => {
    expect(hasNumber('about 12 a second')).toBe(true);
    expect(hasNumber('many')).toBe(false);
    expect(hasRequest('get /docs/7')).toBe(true);
    expect(hasRequest('GET docs')).toBe(false);
    expect(hasTable('orders (id, customer)')).toBe(true);
    expect(hasTable('orders: id, customer')).toBe(true);
    expect(hasTable('orders')).toBe(false);
  });
  it('has rooms with a plan near 45 and 90 minutes', () => {
    expect(ROOMS.map((r) => minutesOf(r.id))).toEqual([45, 90, 45]);
    for (const r of ROOMS) expect(findLevel(r.after)).toBeTruthy();
    expect(pushes(QUESTIONS[0], newRound('hotel'))).toHaveLength(3);
  });
  it('talks end with the player', () => {
    for (const t of TALKS) expect(t.turns.length % 2 === 0 || t.id === 'feed').toBe(true);
  });
});

describe('the first question is about your own board', () => {
  const ask = (...cards: [string, string][]) =>
    aboutClasses(cards.map(([name, text]) => ({ name, text }))).ask;
  it.each([
    [[['Shop', 'a\nb\nc\nd\ne\nf\ng\nh()']], 'Shop has 8 lines'],
    [[['Room', 'price\nbook()'], ['Night', 'Price\nsell()']], '“Price” is on Room and on Night'], // prettier-ignore
    [
      [
        ['Room', 'number'],
        ['Desk', 'book()'],
      ],
      'Room only holds facts',
    ],
    [[['Room', 'number\nbook()']], 'She changes her mind'],
    [[['Room', 'number\nbook()\ncancel()']], 'Two people want the last one'],
  ] as [[string, string][], string][])('%#', (cards, begin) => expect(ask(...cards)).toContain(begin));
  it('for a map too', () => {
    expect(aboutParts(['db']).ask).toContain('one server');
    expect(aboutParts(['two', 'db']).ask).toContain('one database');
    expect(aboutParts(['two', 'db', 'copy', 'cache']).ask).toContain('a little old');
    expect(aboutParts(['two', 'db', 'split', 'queue']).ask).toContain('longer and longer');
    expect(aboutParts(['two', 'files']).ask).toContain('five years');
  });
});
