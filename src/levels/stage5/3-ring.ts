import { fullest, moved, type Layout } from '../../engine/ring';
import type { Design, Level, Placed, Play } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';

const SAY: Design['say'] = [
  {
    move: 'Follow',
    claim: 'A hash turns the user into a place on a ring. The next machine keeps the orders.',
  },
  { move: 'Break', claim: 'With “number mod machines”, one more machine changes almost every answer.' },
  { move: 'Place', claim: 'On a ring, only the part just before the new machine moves.' },
  {
    move: 'Explain',
    claim: 'A ring,',
    reason:
      'because machines come and go. The cost is uneven parts, so each machine stands in many places on it.',
  },
];
const ALL: Layout[] = ['mod4', 'mod5', 'ring4', 'ring5', 'many4', 'many5'];
const show =
  (which: Layout): Play =>
  async (s) => {
    s.hide(...ALL.filter((l) => l !== which));
    s.show(which);
  };
/** The fifth machine comes, and users change their colour. */
const grows =
  (kind: 'mod' | 'ring' | 'many'): Play =>
  async (s) => {
    await show(`${kind}4`)(s);
    await s.wait(900);
    await show(`${kind}5`)(s);
    await s.wait(1300);
  };
const onRing = (design: Omit<Design, 'picture'>, which: (p: Placed) => Layout): Design => ({
  ...design,
  place: 'ring',
  picture: (placed) => show(which(placed)),
});

const design = onRing(
  {
    title: 'A fifth machine comes',
    lead: '20 users on four machines. When E comes, at most 5 may move house, and no machine may end up with more than 6.',
    facts: [
      decide(
        'rule',
        'Who decides where a user lives?',
        [
          ['mod', 'User number mod number of machines'],
          ['ring', 'The next machine on the ring, one place for each machine'],
          ['many', 'The next machine on the ring, many places for each machine'],
          ['boxes', 'A hundred small boxes, and a list: which machine has which box'],
        ],
        'many',
        'What changes for a user far away from the new machine?',
        {
          mod: fail(0, `${moved('mod4', 'mod5')} of 20 moved house.`, 'You divide by 5 now, not by 4. So nearly every answer is another one. While they move, nobody can find their orders.', upset('asha', 'Where is everybody going?', grows('mod'))), // prettier-ignore
          ring: fail(1, `Only ${moved('ring4', 'ring5')} moved. But machine C has ${fullest('ring5')} of the 20.`, 'With one place each, chance decides how long the piece before a machine is. C got a long one.', upset('asha', 'C is full!', grows('ring'))), // prettier-ignore
        },
        tiny(
          'A round table, two waiters. Each serves the guests before his chair.',
          ['Each has five chairs, mixed around the table', 'The work is even.'],
          ['Each has one chair, and they sit side by side', 'One serves nearly the whole table.'],
        ),
        ['boxes'],
      ),
    ],
    waves: [
      { name: 'Machine E comes', play: glad('asha', `Only ${moved('many4', 'many5')} move`, grows('many')) },
      { name: 'Who has how many?', play: glad('asha', 'Nicely mixed') },
    ],
    passed: `${moved('many4', 'many5')} of 20 moved, all of them to E, and nobody has more than ${fullest('many5')}.`,
    others: [
      {
        name: 'Also right: small boxes and a list',
        text: 'Each user belongs to one of a hundred boxes, for ever. The list says which machine has which box, and a new machine gets some boxes. It is easy to understand, and the list must never be lost. Many real databases do it like this.',
      },
    ],
    say: SAY,
    again: onRing(
      {
        title: 'And one machine dies',
        lead: 'Machine E stops. Its users need a new home.',
        facts: [
          decide(
            'who',
            'Who takes them? Each machine stands in many places.',
            [
              ['next', 'The next machine on the ring, for each of its places'],
              ['one', 'One machine takes them all'],
            ],
            'next',
            'E stood in four places. Who stands after each of them?',
            {
              one: fail(0, 'That machine got twice the work, and fell too.', 'With many places the neighbours are different each time, so all of them share the work.', upset('asha', 'Now two are down!')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'E stops', play: glad('asha', 'Shared out') }],
        passed: 'It works both ways: a machine comes or goes, and only its own neighbours notice.',
        say: SAY,
      },
      () => 'many5',
    ),
  },
  (p) => (p.rule === 'ring' ? 'ring4' : p.rule === 'many' || p.rule === 'boxes' ? 'many4' : 'mod4'),
);

export const oneMoreMachine: Level = {
  id: '5.3',
  title: 'One more machine',
  place: 'ring',
  minutes: 25,
  fresh: 'Consistent hashing: the ring',
  steps: [
    {
      type: 'read',
      title: 'You add one database, and everybody must move',
      text: [
        'You split by user, as in 5.2. The simplest rule: **user number mod number of machines**. “Mod” is what is left after dividing: 7 mod 4 is 3, since 7 = 4 + 3.',
        'In the picture, each dot is a user. Its colour is the machine that keeps their orders.',
      ],
      setup: show('mod4'),
    },
    {
      type: 'sum',
      move: 'Follow',
      title: 'Move them by hand',
      lead: 'Four machines, with the numbers 0 to 3. Then a fifth one comes, number 4.',
      sums: [
        {
          ask: 'User 7 with four machines: 7 mod 4 = ?',
          unit: 'is the machine',
          answer: 3,
          near: 0.01,
          low: '4 fits once into 7. What is left?',
          high: '4 fits once into 7. What is left?',
          means: 'Machine 3 keeps all orders of this user.',
        },
        {
          ask: 'The same user with five machines: 7 mod 5 = ?',
          unit: 'is the machine',
          answer: 2,
          near: 0.01,
          low: '5 fits once into 7. What is left?',
          high: '5 fits once into 7. What is left?',
          means: 'Machine 2. All of this user’s orders must move, though nothing about the user has changed.',
        },
        {
          ask: 'Users 1 to 20. Only 1, 2, 3 and 20 keep their machine. How many must move?',
          unit: 'users',
          answer: moved('mod4', 'mod5'),
          near: 0.01,
          low: '20 users, and 4 stay.',
          high: '20 users, and 4 stay.',
          means: 'Four of five users move, to make room on one machine. Too many.',
        },
      ],
      setup: grows('mod'),
    },
    {
      type: 'read',
      title: 'Another idea: a ring',
      text: [
        'A **hash** turns any text into a number that looks random, and it is always the same number for the same text. Think of the ring as a clock. Each user gets a place on it by hash, and each machine too.',
        'The rule: a user belongs to **the next machine on the ring**. If a new machine comes, only the users just before it change. The others don’t even notice.',
        'This is called **consistent hashing**.',
      ],
      setup: show('ring4'),
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'explain',
      move: 'Explain',
      title: '“How do you move the data while the shop is open?”',
      lead: 'The question that comes next, nearly always. In which order would you do it?',
      good: 'I copy the part in the background, and nobody notices. From then on, new writes go to both places. I compare the two. If they are the same, I switch the reads to the new one. Only then do I delete the old copy. At each step I can still go back.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onRing(
    {
      title: 'A sixth locker room',
      lead: 'A sports club has five locker rooms for 100 members, and builds a sixth. On Monday everybody should find their things.',
      facts: [
        decide(
          'who',
          'Who moves to the new room?',
          [
            ['some', 'Three or four from each old room'],
            ['all', 'Everybody gets a new room: member number mod 6'],
            ['one', 'All members of room 5'],
          ],
          'some',
          'About one sixth should end up in the new room. Where do they come from?',
          {
            all: fail(0, '80 people looked for their shoes.', 'A new rule for all, because of one new room.', upset('asha', 'My shoes!')), // prettier-ignore
            one: fail(1, 'Room 5 is empty, room 6 is full, and the others are as full as before.', 'The new one should help all the others, not replace one.', upset('asha', 'What did that help?')), // prettier-ignore
          },
          tiny(
            'Two full buses, and a third one comes.',
            ['A few people from each change', 'All three have room now.'],
            ['Everybody gets out and in again', 'We will be late.'],
          ),
        ),
      ],
      waves: [
        { name: 'Monday morning', play: glad('asha', 'My shoes are where they were') },
        { name: 'Is there room?', play: glad('asha', 'In all six') },
      ],
      passed: 'When one comes, only that one’s share should move.',
      say: SAY,
    },
    () => 'many5',
  ),
};
