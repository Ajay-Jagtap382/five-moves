// The first question about your own board. The rules look only at what is there, so they fit any question.
import type { Push } from './types';

/** A class as the player wrote it: a name, and one fact or method on each line. */
export interface Sheet {
  name: string;
  text: string;
}
const lines = (sheet: Sheet) =>
  sheet.text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
const isMethod = (line: string) => line.includes('(');

/** The parts that a player can put on the map in the system room. */
export const PARTS = [
  ['two', 'A second server, and a load balancer'],
  ['cache', 'Fast memory (cache)'],
  ['db', 'A database'],
  ['copy', 'A copy of the database'],
  ['split', 'The database split in parts'],
  ['queue', 'A queue, or a log'],
  ['worker', 'Workers'],
  ['files', 'A file store'],
  ['cdn', 'A CDN'],
  ['side', 'A store made for searching'],
] as const;
export type Part = (typeof PARTS)[number][0];

export function aboutClasses(sheets: Sheet[]): Push {
  const cards = sheets.filter((s) => s.name.trim());
  const full = cards.find((s) => lines(s).length > 7);
  if (full)
    return {
      ask: `${full.name} has ${lines(full).length} lines. What would make you open this class?`,
      points: [
        'You name two different reasons to change it',
        'You take one of them out, into a class of its own',
        'You say what that costs, or why it may stay together',
      ],
      good: 'Count the reasons, not the lines. If it changes when the prices change, and also when the desk works in another way, these are two jobs. Move one out. The cost is one more class and one more call.',
    };
  const seen = new Map<string, string>();
  for (const card of cards)
    for (const line of lines(card).filter((l) => !isMethod(l))) {
      const key = line.toLowerCase();
      const other = seen.get(key);
      if (other && other !== card.name)
        return {
          ask: `“${line}” is on ${other} and on ${card.name}. One day they disagree. Which one is right?`,
          points: [
            'You name one owner',
            'The other one asks it, or copies it on purpose, for a day in the past',
            'You say why it is one for each of these',
          ],
          good: 'One of them owns it, the one that there is one of for each value. The other asks. A copy is right only if it must stay as it was, such as the price on the day of booking. Then say so.',
        };
      seen.set(key, card.name);
    }
  const silent = cards.find((s) => lines(s).length > 0 && !lines(s).some(isMethod));
  if (silent)
    return {
      ask: `${silent.name} only holds facts. Who changes them, and who checks that the change is allowed?`,
      points: [
        'You name the one class that changes it',
        'You name the check, and it stands in the same place',
        'Or you say that it never changes, so it needs no method',
      ],
      good: 'If nothing changes after it was made, it is a record, and that is fine. If something does change, the check belongs next to the facts. Otherwise every caller must remember it, and one of them forgets.',
    };
  if (!cards.some((s) => /cancel|return|undo|remove|delete|release|give ?back|refund/i.test(s.text)))
    return {
      ask: 'She changes her mind and wants out. Which class hears that, and what does it have to undo?',
      points: [
        'You name one class that takes it back',
        'You name everything that has to be undone',
        'Doing it twice does no harm',
      ],
      good: 'The class that said yes also takes it back, because it knows what it gave away. It gives everything back once. A second tap finds that it is over already, and changes nothing.',
    };
  return {
    ask: 'Two people want the last one, in the same second. Which class says no to one of them?',
    points: [
      'You name one owner of the yes',
      'Looking and taking are one step there',
      'You say what holds with two servers: the database decides',
    ],
    good: 'The class that has all of them also gives them away. It looks and takes in one step, behind one lock. That holds in one program. With two servers the database must refuse the second one.',
  };
}

export function aboutParts(parts: readonly Part[]): Push {
  const has = (p: Part) => parts.includes(p);
  if (!has('two'))
    return {
      ask: 'I see one server. It has just died. What does a user see now?',
      points: [
        'You say honestly: nothing works',
        'You add a second one behind a load balancer',
        'Nothing that matters lives only in the server’s memory',
      ],
      good: 'Nothing works, so I need two, with a load balancer that notices which one is alive. For that, the servers must be the same: whatever must survive is in the database or in a shared store.',
    };
  if (has('db') && !has('copy') && !has('split'))
    return {
      ask: 'Your one database dies at eight in the evening. What is lost, and for how long does nothing work?',
      points: [
        'You add a copy that can take over',
        'You say what the last second may lose',
        'You say who decides that the copy is now the first',
      ],
      good: 'I keep a copy that follows it. If the first one dies, the copy takes over within a minute or so. If the copy is a moment behind, that moment can be lost, so for money I wait until the copy has it too. That makes each write a little slower.',
    };
  if (has('cache'))
    return {
      ask: 'What is in your fast memory is a little old. Who gets hurt by that?',
      points: [
        'You name who sees something old',
        'You name the one place that must read the truth',
        'You say after how many seconds it is thrown away',
      ],
      good: 'For a list, some seconds are fine. Where somebody pays or takes the last one, I read the database. Each entry has an end, so an error heals itself after that time.',
    };
  if (has('queue'))
    return {
      ask: 'Your queue gets longer and longer. What happens then?',
      points: [
        'You see it early, by the age of the oldest job',
        'You say which jobs may be dropped, or must wait',
        'You add workers, or slow down whoever sends',
      ],
      good: 'I measure the age of the oldest job, and I am called when it is too old. More workers help if the next part can take it. If not, I drop what is worth nothing any more, keep what is worth money, and tell the sender to slow down.',
    };
  return {
    ask: 'How big is all this after five years, and does it still fit?',
    points: [
      'You make a sum: a day, times the days, times the size',
      'You compare it with one machine',
      'You say what is thrown away, or moved to a cheaper place',
    ],
    good: 'One day in bytes, times 1,825 days, times the copies. If it fits in one database, I don’t split it. Old things that nobody opens go to cheaper files.',
  };
}
