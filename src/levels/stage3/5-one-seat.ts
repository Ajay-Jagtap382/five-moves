import answer from '../../../java/answers/3-5.java?raw';
import file from '../../../java/3-5.java?raw';
import type { Design, Level, Shared } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';

const sell = async (s: Stage) => {
  s.hide('seat');
  s.show('sold');
  await s.wait(600);
};
const both = async (s: Stage) => {
  s.move('w1', 1.2, -2.6, 0, 600);
  s.move('w2', -0.6, -2.7, 0, 600);
  await s.wait(700);
  s.bump(['w1', 'w2', 'seat']);
  s.say('w1', 'That’s my seat!');
  await s.wait(700);
};
const NAMES = ['Asha', 'Ravi'];
const won = (now: Shared, who: number): Shared => ({
  ...now,
  Tickets: now.Tickets === 'none' ? NAMES[who] : `${now.Tickets} and ${NAMES[who]}`,
});
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Can two people book at the same moment? Yes, hundreds.' },
  { move: 'Follow', claim: 'Look if it is free, take it, say yes.' },
  { move: 'Place', claim: 'The show owns its seats,', reason: 'so the show has the lock.' },
  { move: 'Break', claim: 'Two workers both see seat 14 free. Looking and taking must be one step.' },
  {
    move: 'Explain',
    claim: 'One lock for each show,',
    reason:
      'because only its buyers can clash. The cost is a short wait. It works inside one program. With two servers, the database must decide.',
  },
];

const design: Design = {
  title: 'One lock. Where?',
  lead: 'Ten films, a thousand buyers, and one of them wants seat 14.',
  facts: [
    decide(
      'what',
      'What must be one step?',
      [
        ['write', 'Only writing “sold”'],
        ['both', 'Looking and writing together'],
        ['all', 'Looking, writing, paying, sending the mail'],
      ],
      'both',
      'You looked, and it was free. How long is that true?',
      {
        write: fail(0, 'Two tickets for seat 14.', 'Both looked before either wrote. The lock came too late.', upset('w2', 'I have a ticket too!', both)), // prettier-ignore
        all: fail(2, 'Everybody waits until one person has found their bank card.', 'A lock should be held for a moment, not for a minute.', upset('w2', 'Hello?')), // prettier-ignore
      },
      tiny(
        'One toilet, two people.',
        ['Look and lock in one go', 'One gets in.'],
        ['Look, go back for your phone, then lock', 'Surprise.'],
      ),
    ),
    decide(
      'where',
      'Whose lock is it?',
      [
        ['cinema', 'One for the whole cinema'],
        ['show', 'One for each show'],
        ['person', 'One for each buyer'],
      ],
      'show',
      'Can buyers of two different films ever clash?',
      {
        cinema: fail(1, 'Ten films start, and all wait in one line.', 'Buyers of two films can’t take the same seat. Why should they wait for each other?', upset('w2', 'I want another film!')), // prettier-ignore
        person: fail(0, 'Two tickets for seat 14.', 'Each had a lock of their own, so nobody waited. A lock helps only if both use the same one.', upset('w2', 'I have a ticket too!', both)), // prettier-ignore
      },
      tiny(
        'Two rooms, two doors.',
        ['A key for each door', 'Both rooms can be used.'],
        ['One key for the house', 'One waits for nothing.'],
      ),
    ),
  ],
  waves: [
    { name: 'Two want seat 14', play: glad('w1', 'Got it! Sorry, Ravi', sell) },
    { name: 'Ten films at once', play: glad('w2', 'No line at my film') },
    { name: 'Somebody can’t find their card', play: glad('w2', 'I don’t have to wait') },
  ],
  passed: 'One short step, one lock, and it belongs to the thing that people fight for.',
  others: [
    {
      name: 'Also right: a set made for threads',
      text: '`ConcurrentHashMap.newKeySet()` has an `add` that is already one step, and says true to one worker only. Then you need no lock of your own here.',
    },
  ],
  say: SAY,
  again: {
    title: 'The last two umbrellas',
    lead: 'A shop has two left. Asha wants two, and Ravi wants one, at the same moment.',
    facts: [
      decide(
        'step',
        'What is one step here?',
        [
          ['count', '“Are there enough?” and “take them”'],
          ['take', 'Only “take them”'],
        ],
        'count',
        'Two are left. Both ask. Both hear yes.',
        {
          take: fail(0, 'The shop has minus one umbrella.', 'Asking and taking were two steps again.', upset('w2', 'It said there is one!')), // prettier-ignore
        },
      ),
      decide(
        'part',
        'Ravi was first. Asha wants two, one is left.',
        [
          ['none', 'All or nothing: she gets a no'],
          ['one', 'She gets one and pays for two'],
        ],
        'none',
        'What did she ask for?',
        {
          one: fail(1, 'She stands in the rain with half an order.', 'If a part is fine, ask her. Don’t decide it alone.', upset('w1', 'And the other one?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Both at once', play: glad('w2', 'One for me') },
      { name: 'One is left', play: glad('w1', 'Fine, then I go elsewhere') },
    ],
    passed: 'Ask and take are one step, and it is all or nothing.',
    say: SAY,
  },
};

export const oneSeat: Level = {
  id: '3.5',
  title: 'Two workers, one seat',
  place: 'cinema',
  minutes: 40,
  fresh: 'Threads and a lock',
  steps: [
    {
      type: 'read',
      title: 'Your program has many hands',
      text: [
        'A **thread** is one worker that runs your code, line by line. A real program has many of them, for many people at once. And the computer may stop any worker between two lines, and let another one go on.',
        'You are that computer now. You say who runs the next line.',
      ],
    },
    {
      type: 'race',
      move: 'Break',
      title: 'Sell seat 14 twice',
      lead: 'Both run the same three lines. Find an order in which **both** get a ticket.',
      workers: NAMES.map((n) => ({
        name: `${n}’s worker`,
        lines: ['if (sold.contains(14))\n  return false;', 'sold.add(14);', 'return true;'],
      })) as [{ name: string; lines: string[] }, { name: string; lines: string[] }],
      shared: { 'Seat 14': 'free', Tickets: 'none' },
      run: (w, line, now) => {
        if (line === 0) return { now, skip: now['Seat 14'] === 'sold' };
        if (line === 1) return { now: { ...now, 'Seat 14': 'sold' } };
        return { now: won(now, w) };
      },
      end: (now) =>
        String(now.Tickets).includes('and')
          ? {
              ok: true,
              says: 'Two tickets for one seat. Both looked before anybody wrote. No line is wrong, only the gap between them. It is called a **race**.',
            }
          : {
              ok: false,
              says: `Only ${now.Tickets} got a ticket. That is how it should be, and on your laptop it goes well 999 times. Now find the bad one.`,
            },
      way: [0, 1, 0, 1, 0, 1],
      hint: 'What if the second one looks before the first one writes?',
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'race',
      title: 'Now with a lock',
      lead: '`synchronized` lets one worker in at a time. The others wait at the door. Try to sell it twice again.',
      workers: NAMES.map((n) => ({
        name: `${n}’s worker`,
        lines: [
          'synchronized (show) {',
          'if (sold.contains(14))\n  return false;',
          'sold.add(14);\nreturn true; }',
        ],
      })) as [{ name: string; lines: string[] }, { name: string; lines: string[] }],
      shared: { Lock: 'open', 'Seat 14': 'free', Tickets: 'none' },
      run: (w, line, now) => {
        if (line === 0)
          return now.Lock === 'open' ? { now: { ...now, Lock: `${NAMES[w]} is in` } } : undefined;
        if (line === 1)
          return now['Seat 14'] === 'sold' ? { now: { ...now, Lock: 'open' }, skip: true } : { now };
        return { now: { ...won(now, w), 'Seat 14': 'sold', Lock: 'open' } };
      },
      end: (now) => ({
        ok: true,
        says: `One ticket, for ${now.Tickets}. Whatever order you choose, it is never two.`,
      }),
      way: [0, 1, 0, 0, 1, 1],
      hint: '',
    },
    {
      type: 'write',
      title: 'In Java it is one word',
      lead: 'A method that only one worker may run at a time, on this show. Write its first line: `book`, it gets an `int seat` and gives a `boolean`.',
      before: 'class Show {',
      after: '    return sold.add(seat);\n  }\n}',
      indent: '  ',
      accept: [/^(public )?synchronized boolean book\(int seat\)\{$/],
      slips: [
        {
          test: /^(public )?boolean book/,
          says: 'That is the method. Now the word that lets one in at a time.',
        },
        {
          test: /^(public )?boolean synchronized/,
          says: 'Nearly. `synchronized` comes before the `boolean`.',
        },
        {
          test: /syncron|sinchron|synchronised/i,
          says: 'Check the spelling: `synchronized`, with ch and z.',
        },
        { test: /static/, says: 'With `static` it is one lock for all shows. That was the whole cinema.' },
        { test: /\)$/, says: 'Nearly. The method starts with a `{`.' },
      ],
      hint: 'You know `boolean book(int seat) {`. One word goes in front.',
      answer: 'synchronized boolean book(int seat) {',
      means: 'And `sold.add` says false if the seat was there already. Looking and writing in one.',
      play: glad('w1', 'Seat 14, mine', sell),
    },
    {
      type: 'work',
      title: 'Eight real workers',
      lead: 'The test sends eight threads to one seat, two hundred times. See it fail first. Then repair `book`.',
      file,
      answer,
      word: 'TICKET',
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'One room left in the hotel',
    lead: 'The phone and the website sell rooms at the same moment.',
    facts: [
      decide(
        'where',
        'Where is the lock?',
        [
          ['two', 'One in the phone program, one in the website'],
          ['book', 'In the one booking list that both use'],
        ],
        'book',
        'A lock helps only if both use the same one.',
        {
          two: fail(0, 'Two families, one room.', 'Each program locked its own door, and they met inside.', upset('w2', 'We booked!', both)), // prettier-ignore
        },
        tiny(
          'Two doors lead into one room.',
          ['One lock inside, for both', 'One is in.'],
          ['A lock on each door', 'Two are in.'],
        ),
      ),
      decide(
        'long',
        'The guest types their address, two minutes long.',
        [
          ['hold', 'The lock stays closed until they are done'],
          ['short', 'Mark the room as held, and open the lock at once'],
        ],
        'short',
        'How long do all others wait?',
        {
          hold: fail(1, 'Nobody can book anything for two minutes.', 'A lock is for a moment. For minutes, write it down: “held for Asha”.', upset('w1', 'Is it broken?')), // prettier-ignore
        },
        tiny(
          'You keep a table free for a friend.',
          ['Put a sign on it', 'The waiter can go on.'],
          ['The waiter holds the chair', 'And serves nobody.'],
        ),
      ),
    ],
    waves: [
      { name: 'Phone and website at once', play: glad('w2', 'Full. Good to know now') },
      { name: 'Somebody types slowly', play: glad('w1', 'I could book') },
    ],
    passed: 'One lock for one thing, and only for a moment. For minutes you need a hold. That comes next.',
    say: SAY,
  },
};
