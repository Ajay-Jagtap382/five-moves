import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, inTurn, onMap, scene, stops, trip, type More } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How many teams are there, and which part grows fastest?' },
  {
    move: 'Break',
    claim: 'With eleven services and three people, each change touches four of them,',
    reason: 'and one page needs six calls that can each fail.',
  },
  { move: 'Place', claim: 'I start with one app that has clear parts inside.' },
  {
    move: 'Explain',
    claim: 'I split a part when a team or its load needs it,',
    reason: 'because then the split pays. The cost is calls over the network, and no shared transaction.',
  },
];
const cut = (how?: string): More => {
  if (how === 'team' || how === 'eleven' || how === 'layer') {
    const [a, b, c] = {
      team: ['Search', 'Payment', 'Orders'],
      eleven: ['1 to 4', '5 to 8', '9 to 11'],
      layer: ['Screens', 'Logic', 'Data'],
    }[how];
    return { servers: 2, part: c, names: { ts1: a, ts2: b } };
  }
  return { names: { ts1: 'One app' } };
};
const cuts = (label: string): [string, string][] => [
  ['one', 'One app, with clear parts inside'],
  ['eleven', 'Eleven small services'],
  ['layer', 'Three services: screens, logic, data'],
  ['team', label],
];

const small = onMap(
  {
    title: 'First client: three people',
    lead: 'A small shop, three people who build it. Then the wish comes: “We want gift wrapping.”',
    facts: [
      decide(
        'cut',
        'How do you cut the app?',
        cuts('Four services: search, orders, payment, users'),
        'one',
        'Three people. Who gets up at night when service 7 fails?',
        {
          eleven: fail(0, 'Gift wrapping touched four services, and took three weeks.', 'Four changes, four releases, in the right order. All for one tick box.', upset('ravi', 'For wrapping paper?')), // prettier-ignore
          layer: fail(0, 'Gift wrapping touched all three.', 'A tick on the screen, a rule in the logic, a column in the data. Cut by layer, and every wish cuts through all of them.', upset('ravi', 'For wrapping paper?')), // prettier-ignore
          team: fail(1, 'Payment stopped at night. The one who knows it was asleep, and so were the other two.', 'Four things that can fail, for three people. Split when somebody needs it.', upset('asha', 'I can’t pay!', stops('part'))), // prettier-ignore
        },
        tiny(
          'Three people cook for ten guests.',
          ['One kitchen', 'They talk across the table.'],
          ['Four kitchens in four houses', 'They phone all evening.'],
        ),
      ),
    ],
    waves: [
      { name: '“We want gift wrapping”', play: glad('ravi', 'Done by noon') },
      { name: 'A normal night', play: glad('asha', 'Paid', trip('s1', 'db')) },
    ],
    passed: 'One app. It isn’t old-fashioned, it is called a **monolith**, and for three people it wins.',
    say: SAY,
  },
  (p) => cut(p.cut),
);

const design = onMap(
  {
    title: 'Second client: two hundred people',
    lead: 'The same shop, years later. Twenty teams. Everybody waits for one release each Thursday.',
    facts: [
      decide(
        'cut',
        'And how do you cut now?',
        cuts('Along the teams: search, orders, payment, users'),
        'team',
        'One wish should need one team. Which cut does that?',
        {
          one: fail(0, 'Gift wrapping was ready on Monday. Search had a fault, so nobody could release until the week after.', 'Two hundred people in one app wait for each other. It works, but slowly.', upset('ravi', 'Next Thursday, maybe')), // prettier-ignore
          eleven: fail(0, 'Four services had to change for one wish.', 'Small isn’t the goal. The cut must go where teams and wishes differ.', upset('ravi', 'Who does what?')), // prettier-ignore
          layer: fail(0, 'Three teams in each wish, and each waits for the others.', 'Cut by layer, every wish cuts through all of them.', upset('ravi', 'We wait for “Data”')), // prettier-ignore
        },
        tiny(
          'A newspaper with sport, politics and food.',
          ['A team for each subject', 'Sport can finish alone.'],
          ['A team for texts, one for pictures, one for titles', 'Each page needs all three.'],
        ),
      ),
      decide(
        'data',
        'Orders needs the name of a user. Where does it get it?',
        [
          ['ask', 'It asks the service for users'],
          ['reach', 'It reads the user table directly, that’s quicker'],
        ],
        'ask',
        'The user team wants to change its table on Monday. Whom must they ask?',
        {
          reach: fail(1, 'The user team renamed a column, and orders fell over.', 'If two share a table, they aren’t two. Each service owns its data, and the others ask.', upset('asha', 'My orders are gone!', stops('part'))), // prettier-ignore
        },
        tiny(
          'You need sugar from your neighbour.',
          ['Ring the bell', 'They can move the sugar as they like.'],
          ['Climb through the kitchen window', 'One day the sugar is somewhere else.'],
        ),
      ),
    ],
    waves: [
      { name: '“We want gift wrapping”', play: glad('ravi', 'One team, one day') },
      { name: 'The user team changes its table', play: glad('asha', 'I noticed nothing', crowd('lb', 's1')) },
    ],
    passed: 'One wish, one team. The page now needs three calls, and each may fail. You pay for the split.',
    say: SAY,
    again: onMap(
      {
        title: 'Only search is slow',
        lead: 'Twelve people, one app. Search needs ten times as many machines as all the rest.',
        facts: [
          decide(
            'cut',
            'What do you cut out?',
            [
              ['search', 'Search, and nothing else'],
              ['all', 'Everything, if we are at it'],
              ['none', 'Nothing, we run the whole app ten times'],
            ],
            'search',
            'Which part is different from the others?',
            {
              all: fail(0, 'Half a year of moving, and search is still slow.', 'Only one part had a reason to leave.', upset('ravi', 'And search?')), // prettier-ignore
              none: fail(0, 'It works, and nine tenths of the money are for nothing.', 'You copy payment and orders ten times, only because of search.', upset('ravi', 'That bill!')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'Everybody searches', play: glad('asha', 'Quick', crowd('lb', 's2')) }],
        passed: 'Different load is the second good reason to split. The first is different teams.',
        say: SAY,
      },
      (p) => ({ servers: p.cut === 'search' ? 2 : 1, names: { ts1: 'Shop', ts2: 'Search' } }),
    ),
  },
  (p) => cut(p.cut),
);

export const oneOrMany: Level = {
  id: '5.7',
  title: 'One app or many',
  place: 'net2',
  minutes: 30,
  fresh: 'Services, and when you don’t need them',
  steps: [
    {
      type: 'read',
      title: '“Do we need microservices?”',
      text: [
        'A **service** is a part of the app that runs on its own, with its own data. The others call it over the network. Many small ones are called **microservices**.',
        'You will design for two clients. The question is the same, and the answers aren’t.',
      ],
      setup: scene({ names: { ts1: 'One app' } }),
      next: 'Three people first',
    },
    { type: 'design', move: 'Place', design: small },
    {
      type: 'pick',
      move: 'Follow',
      title: 'What does a call over the network cost?',
      lead: 'Inside one app, orders calls payment: `payment.pay(order)`. Now payment is a service on another machine.',
      options: [
        {
          label: 'It is a thousand times slower, and it may never answer',
          right: true,
          says: 'Still only a thousandth of a second. But the second half is the real price: a method always answers, a network doesn’t.',
        },
        { label: 'Nothing, it is the same call', says: 'It looks the same in the code. That is why people get it wrong.' }, // prettier-ignore
        { label: 'One coin', says: 'That too. But look at what can go wrong.' },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'explain',
      move: 'Explain',
      title: '“How do you cut one part out of a running app?”',
      lead: 'Everybody uses the shop while you do it. In which steps?',
      good: 'First I put one clear method in front of the part, inside the app, so that all calls go through it. Then I build the service and send a small share of the calls there. I compare the answers. If they are the same, I raise the share until all go there. Then the old code can go.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'One kitchen, or five stalls',
      lead: 'A food court. One owner with four cooks. Next year five owners with twenty cooks.',
      facts: [
        decide(
          'now',
          'This year: one owner, four cooks.',
          [
            ['one', 'One kitchen'],
            ['five', 'Five stalls with a stove each'],
          ],
          'one',
          'Four cooks, five stoves.',
          {
            five: fail(0, 'One stall is always empty, and salt must be bought five times.', 'More parts than people.', upset('ravi', 'Hello? Anybody?')), // prettier-ignore
          },
          tiny('Two friends open a shop.', ['One till', 'Enough.'], ['Four tills', 'And who sits there?']),
        ),
        decide(
          'then',
          'Next year: five owners, five kinds of food.',
          [
            ['stalls', 'A stall for each owner, with its own fridge'],
            ['work', 'One stall for cutting, one for cooking, one for plates'],
          ],
          'stalls',
          'The owner of the pizza wants a new pizza. Whom must he ask?',
          {
            work: fail(1, 'For a new pizza, three stalls must agree.', 'Cut by step, each dish needs all of them. Cut by owner, each can decide alone.', upset('asha', 'It’s cold by now', inTurn(trip('s1', 's2')))), // prettier-ignore
          },
          tiny(
            'Two teachers, two classes.',
            ['Each has a class', 'And plans alone.'],
            ['One teaches mornings, one afternoons, both classes', 'They phone each evening.'],
          ),
        ),
      ],
      waves: [
        { name: 'This year', play: glad('ravi', 'Good food') },
        { name: 'A new pizza, next year', play: glad('asha', 'Hot!') },
      ],
      passed: 'Count the owners, not the parts.',
      say: SAY,
    },
    (p): More =>
      p.now === 'five' || p.then ? { servers: 2, part: 'Curry', names: { ts1: 'Pizza', ts2: 'Rice' } } : { names: { ts1: 'Kitchen' } }, // prettier-ignore
  ),
};
