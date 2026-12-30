import type { Design, Level, Placed, Play } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How fast must a driver be found, and how exact must the place be?' },
  { move: 'Follow', claim: 'Drivers report, a rider asks, one driver says yes.' },
  {
    move: 'Place',
    claim: 'Positions in fast memory, by square,',
    reason: 'because they are worth nothing after a few seconds. Rides go into the database.',
  },
  { move: 'Break', claim: 'A driver just across the line of a square: I look in the neighbours, too.' },
  {
    move: 'Explain',
    claim: 'Squares,',
    reason: 'because I search nine small lists and not the whole country. The cost is many updates.',
  },
];
const light =
  (...on: string[]): Play =>
  (s) => {
    s.hide('one', 'nine', 'all', 'stadium', 'split');
    s.show(...on);
  };
const comes: Play = async (s) => {
  s.move('d1', -0.35, 0.3, 0, 700);
  await s.wait(800);
};
const onSquares = (design: Omit<Design, 'picture'>, picture: (p: Placed) => Play): Design => ({
  ...design,
  place: 'squares',
  picture,
});

const design = onSquares(
  {
    title: 'Find a driver for Asha',
    lead: '100,000 drivers send their position every four seconds. Asha stands at a corner. The yellow car is ten metres away, across a line.',
    facts: [
      decide(
        'store',
        'Where do the positions go?',
        [
          ['db', 'Into the database'],
          ['mem', 'Into fast memory. Each ends by itself after 30 seconds'],
        ],
        'mem',
        '25,000 updates a second. And what is a position worth after a minute?',
        {
          db: fail(0, 'The database got 25,000 writes a second, and can do 500.', 'Nobody will ever ask where driver 9 was at 10:04:12. If the memory dies, all send again within four seconds.', upset('ravi', 'No cars at all?')), // prettier-ignore
        },
        tiny(
          'You call out on a football field: “I’m here! Now here!”',
          ['Nobody writes it down', 'It’s old in a second.'],
          ['Each call goes into a book', 'The book is full by noon.'],
        ),
      ),
      decide(
        'look',
        'Asha asks for a car. Where do you look?',
        [
          ['all', 'At all drivers, and sort them by distance'],
          ['one', 'In her square'],
          ['nine', 'In her square and the eight around it'],
          ['tree', 'In a tree that splits crowded squares into smaller ones, and in the neighbours'],
        ],
        'nine',
        'You stand at a corner. Must you look at the whole country? And what is right behind the line?',
        {
          all: fail(1, 'For each rider, 100,000 distances were calculated.', 'Drivers in Delhi don’t help somebody in Pune. Look only where a car could be near.', upset('asha', 'Still searching …', light('all'))), // prettier-ignore
          one: fail(1, 'The yellow car was ten metres away, and you sent one from two kilometres.', 'It stood in the next square. A line on a map isn’t a wall.', upset('asha', 'There’s one right here!', light('one'))), // prettier-ignore
        },
        tiny(
          'You look for your keys. You sat on the sofa.',
          ['Look on it, and around it', 'Behind the cushion.'],
          ['Search the whole house', 'Or only under one cushion.'],
        ),
        ['tree'],
      ),
      decide(
        'two',
        'Asha and Ravi both get offered the yellow car.',
        [
          ['first', 'The driver decides, he sees both'],
          ['cond', 'The database: “set driver 9 to offered for 15 seconds, only if he’s free”'],
        ],
        'cond',
        'One owner says yes once. You know it from seat 14.',
        {
          first: fail(2, 'Two people stood at the car and shouted.', 'Who is busy is a fact with only one truth, so it lives in the database, with an end time. If your server dies, the offer ends by itself.', upset('ravi', 'That’s my car!')), // prettier-ignore
        },
        tiny(
          'One last taxi at the station, two people.',
          ['The man at the stand gives it to one', 'Clear.'],
          ['Both open a door', 'And now?'],
        ),
      ),
    ],
    waves: [
      { name: '100,000 drivers report', play: glad('ravi', 'I see them move', comes) },
      { name: 'Asha wants a car', play: glad('asha', 'Two minutes. Nice', async (s) => { await light('nine')(s); await comes(s); }) }, // prettier-ignore
      { name: 'Two riders, one car', play: glad('ravi', 'I get the next one') },
    ],
    passed: 'Positions in memory, nine small lists, and one owner for “who is busy”.',
    others: [
      {
        name: 'Also right: a tree that splits',
        text: 'In a village one square holds two cars, at the stadium two thousand. A tree cuts the crowded ones into four, again and again, so each list stays short. It’s more work when cars move. It’s called a **quadtree**.',
      },
    ],
    say: SAY,
    again: onSquares(
      {
        title: 'The football match is over',
        lead: 'Two thousand cars in one square, and thousands who want one.',
        facts: [
          decide(
            'crowd',
            'What do you do with that square?',
            [
              ['split', 'Cut it into smaller squares'],
              ['big', 'Take bigger squares, then there are fewer'],
            ],
            'split',
            'What makes it slow: the number of squares, or the number of cars in one?',
            {
              big: fail(0, 'Now one square held the whole city.', 'You search one list. So the lists must be short, not few.', upset('asha', 'I’ll walk', light('stadium'))), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'Everybody wants a car', play: glad('asha', 'Got one', light('stadium', 'split')) }],
        passed: 'Small squares where it is crowded, big ones where it isn’t.',
        say: SAY,
      },
      () => light('stadium'),
    ),
  },
  (p) => light(...({ all: ['all'], one: ['one'], nine: ['nine'], tree: ['nine'] }[p.look ?? ''] ?? [])),
);

export const rideSharing: Level = {
  id: '6.5',
  title: 'Ride sharing',
  place: 'squares',
  minutes: 45,
  fresh: 'Searching by place. You begin with an empty sheet',
  steps: [
    {
      type: 'read',
      title: '“Design Uber”',
      text: [
        'This time you go first. Take a sheet of paper and 20 minutes. Numbers, requests, tables, map, one deep dive. Speak aloud while you draw, like in the real round.',
        'What the client tells you: 100,000 drivers are on the road. Each sends its position every four seconds. A million rides a day. A car should be found within two seconds.',
      ],
      next: 'I have a sheet',
    },
    {
      type: 'explain',
      title: 'Your map, in five lines',
      lead: 'Look at your sheet and write: where do positions go, where do rides go, how do you find a near driver, how do two riders not get the same one, what breaks?',
      good: 'Positions go into fast memory, since 25,000 updates a second are far too many for a database, and they are old after seconds. Rides go into the database, with transactions. The map is cut into squares, and I look in the rider’s square and the eight around it. A driver is offered with a conditional update that ends after 15 seconds. If the memory dies, all drivers send again within four seconds, so it fills by itself.',
    },
    {
      type: 'sum',
      title: 'Compare your numbers',
      lead: 'Round, and say what you assume.',
      sums: [
        {
          ask: '100,000 drivers, one position every 4 seconds. How many a second?',
          unit: 'a second',
          answer: 25000,
          near: 0.05,
          low: '100,000 divided by 4.',
          high: '100,000 divided by 4.',
          means: '25,000 writes. Fifty databases, or one fast memory.',
        },
        {
          ask: 'A million rides a day at 1 KB, for five years: how many TB? (1 GB a day, 1,825 days)',
          unit: 'TB',
          answer: 1.8,
          near: 0.12,
          low: '1,825 GB. 1,000 GB are a TB.',
          high: '1,825 GB. 1,000 GB are a TB.',
          means: 'About 1.8 TB. Rides are small. One database with a copy can hold them.',
        },
      ],
    },
    { type: 'design', design },
    {
      type: 'write',
      title: 'Offer a driver to one rider only',
      lead: "Set driver 9 to offered, only if his state is `'free'`. The table `drivers` has `id` and `state`. Write the end.",
      before: "UPDATE drivers SET state = 'offered'",
      after: '',
      indent: '',
      accept: [/^WHERE id=9 AND state='free';$/i, /^WHERE state='free' AND id=9;$/i],
      slips: [
        { test: /^WHERE id=9;?$/i, says: 'That offers him even if he’s busy. Add the condition.' },
        { test: /^WHERE state='free';?$/i, says: 'Now all free drivers of the country are offered to Asha!' },
        { test: /state=free/i, says: "A text needs quotes: `'free'`." },
        { test: /==|&&/, says: 'In SQL it is one `=`, and the word `AND`.' },
        { test: /['9]$/, says: 'Nearly. The line ends with a `;`.' },
      ],
      hint: 'The same line as for seat 14: which one, and only if it’s free.',
      answer: "WHERE id = 9 AND state = 'free';",
      means: '1 row changed: Asha may have him. 0 rows: take the next driver on the list.',
      play: glad('asha', 'He’s mine', comes),
    },
    {
      type: 'pick',
      title: 'They push: “The memory with all positions dies”',
      lead: 'For a moment nobody knows where any car is.',
      options: [
        {
          label:
            'After four seconds everybody has sent a new position. Until then the app says: “one moment”',
          right: true,
          says: 'Yes. Data that comes again by itself needn’t be saved. Who is busy isn’t lost, because it never lived there.',
        },
        { label: 'We load the positions from last night’s backup', says: 'Where the cars were last night. Funny, but no.' }, // prettier-ignore
        { label: 'We must write each position to disk, too', says: 'You would pay for 25,000 writes a second to save four seconds.' }, // prettier-ignore
      ],
    },
    {
      type: 'explain',
      title: '“Why not simply take the nearest driver at once?”',
      lead: 'Two riders, two drivers. Try it with a small drawing. When is the nearest one wrong?',
      good: 'The nearest driver for Asha may be the only one near Ravi. If she takes him, she waits one minute less, and he waits ten more. So I collect the requests of one area for a second or two and match them together. The cost is that short wait, and I would ask if it’s worth it.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onSquares(
    {
      title: 'The nearest free charging point',
      lead: 'Electric cars look for a place to charge. There are 20,000 charging points, and they don’t move.',
      facts: [
        decide(
          'store',
          'Where do the places of the charging points go?',
          [
            ['db', 'Into the database, with an index by square'],
            ['mem', 'Into fast memory, updated every four seconds'],
          ],
          'db',
          'How often does a charging point drive away?',
          {
            mem: fail(0, '20,000 posts told you every four seconds that they are still there.', 'You copied Uber, and not its reason. What doesn’t move needs no fast memory.', upset('ravi', 'It hasn’t moved')), // prettier-ignore
          },
          tiny(
            'A list of all post offices in town.',
            ['Print it once a year', 'Fine.'],
            ['Ask each one every four seconds', '“Still here.”'],
          ),
        ),
        decide(
          'near',
          'How do you find near ones?',
          [
            ['nine', 'The square and its eight neighbours'],
            ['all', 'All 20,000, sorted by distance'],
          ],
          'nine',
          'This part is the same as with cars.',
          {
            all: fail(1, 'It works, and it’s slow for no reason.', 'What stays from Uber are the squares. Take from an old answer only what fits.', upset('asha', 'My battery …', light('all'))), // prettier-ignore
          },
          tiny('Where’s the nearest shop?', ['Look around the corner', 'There.'], ['Read the phone book', 'From A to Z.']), // prettier-ignore
        ),
      ],
      waves: [
        { name: 'A normal day', play: glad('ravi', 'All where they were') },
        { name: 'A nearly empty battery', play: glad('asha', '300 metres. Phew', light('nine')) },
      ],
      passed: 'Same search, other storage. Ask what moves.',
      say: SAY,
    },
    () => light('nine'),
  ),
};
