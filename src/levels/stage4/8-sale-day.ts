import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, dies, flood, onMap, phones, inTurn, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How old may a price on the page be? A few seconds.' },
  { move: 'Follow', claim: 'The tap looks in the cache first. Only a miss goes on to the database.' },
  { move: 'Place', claim: 'A cache for the product page. Each entry ends after a few seconds.' },
  {
    move: 'Break',
    claim:
      'When an entry ends, thousands may miss at once, so one fetches and the others wait. If the cache dies, I let in fewer people.',
  },
  {
    move: 'Explain',
    claim: 'A cache,',
    reason:
      'because everyone reads the same page. The cost is an old price for a moment, so payment reads the real one.',
  },
];
const parts = (p: Record<string, string>) => ({
  servers: p.servers === 'two' ? 2 : 1,
  db: p.crowd === 'big' ? ('big' as const) : ('small' as const),
  cache: p.crowd === 'cache',
});

const festival = onMap(
  {
    title: 'Festival: 4,000 taps a second',
    lead: 'All want the same ten products. It must go on if a server stops. They can pay 16 coins. A price on the page may be a few seconds old.',
    setup: phones('₹500'),
    facts: [
      decide(
        'servers',
        'Servers: each can do 5,000',
        [
          ['one', 'One: 3 coins'],
          ['two', 'Two: 6 coins'],
        ],
        'two',
        'One is fast enough. And if it stops?',
        {
          one: fail(1, 'It was fast enough. Then it stopped.', 'The client said: it must go on. That was the second half of the sentence.', upset('ravi', 'In the middle of the sale!', dies())), // prettier-ignore
        },
        tiny('Switch one off.', ['There were two', 'It goes on.'], ['There was one', 'Dark.']),
      ),
      decide(
        'crowd',
        'The database can do 500, and 4,000 come',
        [
          ['same', 'Leave it: 4 coins'],
          ['cache', 'A cache in front: 1 coin'],
          ['big', 'A bigger database: 10 in place of 4'],
        ],
        'cache',
        '4,000 people ask for the same page. How often does the answer change?',
        {
          same: fail(0, 'The database gave up after a second.', '4,000 questions, and it can do 500. But they all ask the same thing.', upset('asha', 'Nothing loads!', flood('xdb', 'db', 's1', 'db'))), // prettier-ignore
        },
        tiny(
          'Ten people ask you for the time.',
          ['Look once, tell all ten', 'One look.'],
          ['Look for each', 'Ten looks, the same answer.'],
        ),
        ['big'],
      ),
      decide(
        'end',
        'An answer that is kept: for how long?',
        [
          ['ever', 'Until somebody deletes it'],
          ['seconds', 'It ends after five seconds'],
        ],
        'seconds',
        'What did the client say about old prices?',
        {
          ever: fail(2, 'The price dropped an hour ago. The page still says ₹500.', 'A copy doesn’t know that the truth has changed. Give it an end, like a hold.', upset('asha', 'The poster says ₹300!', phones('₹500'))), // prettier-ignore
        },
        tiny(
          'Milk without a date.',
          ['Write a date on it', 'You know when to stop.'],
          ['It looks fine', 'It isn’t.'],
        ),
      ),
    ],
    waves: [
      { name: '4,000 taps a second', play: inTurn(crowd('lb', 's1', 'cache'), glad('asha', 'It loads!')) },
      { name: 'A server stops', play: inTurn(dies(), trip('lb', 's2'), glad('ravi', 'I noticed nothing')) },
      { name: 'The price drops', play: glad('asha', '₹300. Now!', phones('₹300')) },
    ],
    passed: 'You looked once and told everybody. 24 of 25 taps never reach the database.',
    others: [
      {
        name: 'Also right: the bigger database, 16 coins',
        text: 'The price is always true, and there is one part less that can be old. It costs five coins more. If they ask “which one?”, that is the sentence they want.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Exam week: marks may never be old',
        lead: '3,000 taps a second. “A wrong mark for five seconds, and I have a hundred parents on the phone.” 17 coins.',
        facts: [
          decide(
            'crowd',
            'What now?',
            [
              ['cache', 'The cache, it worked last time'],
              ['big', 'The bigger database'],
            ],
            'big',
            'Read what the client says about old answers.',
            {
              cache: fail(0, 'Ravi saw his old mark for five seconds, and his father called.', 'Same crowd, another client. The best answer changed, because the sentence changed.', upset('ravi', 'I failed?!', phones('C', 'C'))), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'A mark is corrected', play: glad('ravi', 'B! And never C', phones('B')) }],
        passed: 'A cache is no medal. It is a trade: fast and a little old. This client can’t take old.',
        say: SAY,
      },
      (p) => ({ servers: 2, db: p.crowd === 'cache' ? 'small' : 'big', cache: p.crowd === 'cache' }),
      17,
    ),
  },
  parts,
  16,
);

const small = onMap(
  {
    title: 'First client: a small shop',
    lead: '12 taps a second. A short stop is fine. They can pay 9 coins.',
    facts: [
      decide(
        'add',
        'What do you add to one server and one database?',
        [
          ['none', 'Nothing'],
          ['two', 'A second server: 3 coins'],
          ['cache', 'A cache and a second server: 4 coins'],
        ],
        'none',
        'How many taps come? How many can it do?',
        {
          two: fail(1, '10 coins. The client can pay 9.', 'They said that a short stop is fine. You sold them something that they don’t need.', upset('ravi', 'I sell ten shoes a day')), // prettier-ignore
          cache: fail(1, '11 coins, for 12 taps a second.', 'The database can do 500. It is nearly asleep.', upset('ravi', 'I sell ten shoes a day')), // prettier-ignore
        },
        tiny(
          'A bike for one person.',
          ['One bike', 'Good.'],
          ['A bus, in case friends come', 'You pay for the bus each day.'],
        ),
      ),
    ],
    waves: [
      { name: '12 taps a second', play: glad('asha', 'Quick', trip('s1', 'db')) },
      { name: 'The bill comes', play: glad('ravi', '7 coins. Thank you') },
    ],
    passed: 'KISS, on a map. The hardest answer in an interview is “nothing”. Say it with your number.',
    say: [
      { move: 'Ask', claim: 'How many taps, and may it stop for a moment?' },
      { move: 'Place', claim: 'One server and one database,', reason: 'because 12 a second is easy.' },
      {
        move: 'Explain',
        claim: 'I add nothing,',
        reason: 'because each part costs money and can break. The cost is a short stop now and then.',
      },
    ],
  },
  (p) => ({ servers: p.add === 'two' || p.add === 'cache' ? 2 : 1, cache: p.add === 'cache' }),
  9,
);

export const saleDay: Level = {
  id: '4.8',
  title: 'Sale day',
  place: 'net',
  minutes: 35,
  fresh: 'A cache, and two very different clients',
  steps: [
    {
      type: 'read',
      title: 'Two clients on one day',
      text: [
        'A small shop calls in the morning, and a festival shop in the evening. The same question: “Design my shop.” The answers are not the same.',
      ],
      next: 'The small one first',
    },
    { type: 'design', move: 'Place', design: small },
    {
      type: 'read',
      title: 'A new part: the cache',
      text: [
        'A **cache** is a small, very fast memory with copies of answers. The server looks there first. If it is there: a **hit**, done. If not: a **miss**, so it asks the database and leaves a copy.',
        'It costs 1 coin and does 50,000 a second. In the sale, 24 of 25 taps are hits. You built one yourself, in 3.4.',
      ],
      setup: trip('s1', 'db'),
    },
    {
      type: 'sum',
      title: 'What is left for the database?',
      lead: '4,000 taps a second. 24 of 25 stop at the cache.',
      sums: [
        {
          ask: 'So 1 of 25 goes on. How many is that?',
          unit: 'a second',
          answer: 160,
          near: 0.05,
          low: '4,000 divided by 25.',
          high: '4,000 divided by 25.',
          means: '160 a second. The database can do 500, so it is fine now, without being any stronger.',
        },
      ],
    },
    { type: 'design', move: 'Place', design: festival },
    {
      type: 'pick',
      move: 'Break',
      title: 'They push: “The entry ends. What happens in that second?”',
      lead: '4,000 people ask, and the copy has just ended.',
      options: [
        {
          label: 'One fetches it, and the others wait for that one',
          right: true,
          says: 'Yes. Otherwise all 4,000 run to the database together. That is called a **stampede**.',
        },
        {
          label: 'Nothing special, they all fetch it',
          says: '4,000 at once, at a database that can do 500.',
          play: flood('xdb', 'db', 'lb', 's1', 'db'),
        },
        {
          label: 'Never let it end',
          says: 'Then the price is old for ever. You tried that.',
        },
      ],
    },
    {
      type: 'pick',
      title: 'And if she pays with an old price?',
      lead: 'The page says ₹500, and it has been ₹550 for two seconds.',
      options: [
        {
          label: 'Paying reads the price from the database, and shows her if it changed',
          right: true,
          says: 'Exactly. A cache is for looking. Money looks at the truth.',
        },
        {
          label: 'She pays ₹500, bad luck for the shop',
          says: 'Some shops do that. But then they decided it.',
        },
        { label: 'Take the ₹550 without a word', says: 'That would be her last order.' },
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'The score of the final',
      lead: 'A million people look at one page. The score may be three seconds old. But the referee writes it, and must always see the real one.',
      setup: phones('2:1'),
      facts: [
        decide(
          'fans',
          'What do the fans read?',
          [
            ['cache', 'The cache, three seconds old at most'],
            ['db', 'The database'],
          ],
          'cache',
          'One answer, a million people.',
          {
            db: fail(0, 'The page fell with the first goal.', 'They all ask the same question at the same moment.', upset('asha', 'What happened?!', flood('xdb', 'db', 'lb', 's1', 'db'))), // prettier-ignore
          },
          tiny('One answer, many who ask.', ['A big board', 'All can read it.'], ['Ask the referee', 'He has a game to run.']), // prettier-ignore
        ),
        decide(
          'referee',
          'And the referee?',
          [
            ['db', 'The database'],
            ['cache', 'The cache, like all others'],
          ],
          'db',
          'He writes 3:1, looks, and sees 2:1.',
          {
            cache: fail(1, 'He saw 2:1, and typed the goal again. Now it is 4:1.', 'Who writes must see what they wrote.', upset('ravi', '4:1?!', phones('4:1'))), // prettier-ignore
          },
          tiny(
            'You save a text and look at it again.',
            ['You see the new one', 'Good.'],
            ['You see the old one', 'You type it all again.'],
          ),
        ),
      ],
      waves: [
        { name: 'Goal!', play: glad('asha', '3:1!', phones('3:1')) },
        { name: 'The referee checks', play: glad('ravi', '3:1. Right') },
      ],
      passed: 'Many who read may see a copy. The one who writes reads the truth.',
      say: SAY,
    },
    (p) => ({ servers: 2, cache: p.fans === 'cache' }),
  ),
};
