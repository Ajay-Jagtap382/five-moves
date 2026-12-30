import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, flood, inTurn, onMap, phones, scene, stops, trip } from '../stage5/map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How many tickets for each person, and are the seats numbered?' },
  { move: 'Follow', claim: 'Wait, choose, hold, pay.' },
  {
    move: 'Place',
    claim: 'A line in front of everything,',
    reason: 'so the shop sees only as many people as it can serve.',
  },
  { move: 'Break', claim: 'Two people tap one seat, and the database lets one win.' },
  {
    move: 'Explain',
    claim: 'A waiting room,',
    reason:
      'because a slow “please wait” is better than a page that dies. The cost is that people wait even when a server is free.',
  },
];
const MAP = { servers: 2, bank: 'Bank' };

const design = onMap(
  {
    title: '100,000 people, 500 seats',
    lead: 'The concert opens at ten. The client: “It must be fair, and it must not fall over.” They can pay 18 coins.',
    setup: phones('10:00'),
    facts: [
      decide(
        'door',
        'What stands before the shop?',
        [
          ['none', 'Nothing. Five servers: 19 coins'],
          ['big', 'Nothing, but a bigger database: 16 coins'],
          ['random', 'A line. Everybody who came before ten gets a random place: 14 coins'],
          ['time', 'A line, by the time of arrival: 14 coins'],
        ],
        'random',
        '500 seats, 100,000 people. What do most of them need from you?',
        {
          none: fail(0, '1,700 people a second reached a database that can do 500.', '99,500 of them will get nothing anyway. They need a fast and kind “please wait”, not a server.', upset('asha', 'Error. Error. Error.', flood('xdb', 'db', 'lb', 's1', 'db'))), // prettier-ignore
          big: fail(1, 'It held. And all 500 seats went to programs within two seconds.', 'If the fastest tap wins, a program wins. The client said fair.', upset('ravi', 'Sold out after 2 seconds?')), // prettier-ignore
        },
        tiny(
          'Free ice cream for ten children. A hundred come.',
          ['Each draws a number', 'Nobody pushes.'],
          ['Whoever is first', 'The biggest ones win.'],
        ),
        ['time'],
      ),
      decide(
        'ask',
        'How does a waiting phone know when it’s its turn?',
        [
          ['server', 'It asks our server every five seconds'],
          [
            'file',
            'One tiny file in the CDN says “now serving: 4,200”. The phone compares it with its own number',
          ],
        ],
        'file',
        '100,000 phones ask every five seconds. How many is that a second?',
        {
          server: fail(2, 'The waiting room fell over.', '20,000 questions a second, and all have the same answer. Something that is the same for all belongs into the CDN.', upset('asha', 'Not even waiting works?', flood('x1', 's1', 'lb', 's1'))), // prettier-ignore
        },
        tiny(
          'At the doctor’s: whose turn is it?',
          ['A number on the wall', 'All can see it.'],
          ['Everybody asks at the desk', 'All the time.'],
        ),
      ),
      decide(
        'late',
        'The bank is slow. The money comes after her hold has ended, and the seat is gone.',
        [
          [
            'longer',
            'While a payment is being checked, the hold gets longer once. If it’s still too late, refund by itself',
          ],
          ['bad', 'She was too slow, bad luck'],
        ],
        'longer',
        'Whose fault is it? And who has her money?',
        {
          bad: fail(3, 'She has paid, and has no seat and no answer.', 'Whenever money and a seat can miss each other, a job must notice it and pay back.', upset('asha', 'My money?!', stops('part'))), // prettier-ignore
        },
        tiny(
          'You keep a table for a guest who has called from the taxi.',
          ['Ten minutes longer', 'He’s on his way.'],
          ['Give it away at eight sharp', 'He stands at the door at 8:01.'],
        ),
      ),
    ],
    waves: [
      { name: 'Ten o’clock', play: glad('asha', 'Place 4,310. All right', inTurn(crowd('cdn'), phones('4310', '812'))) }, // prettier-ignore
      { name: 'Who gets in?', play: glad('ravi', 'It was a fair draw') },
      { name: '100,000 phones wait', play: glad('asha', 'It counts down', crowd('cdn')) },
      { name: 'The bank is slow', play: glad('asha', 'It took a while, and I have it', trip('s1', 'bank')) },
    ],
    passed: 'You sent 99,500 people a kind “no”, cheaply, and 500 had all the time they needed.',
    others: [
      {
        name: 'Also right: by the time of arrival',
        text: 'It feels fair, and people understand it. But then they come at six in the morning and wait, and programs come even earlier. Ask the client what fair means.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Bots have a thousand accounts',
        lead: 'One seller sends programs with 1,000 accounts into your line.',
        facts: [
          decide(
            'bots',
            'What helps?',
            [
              [
                'cost',
                'One place for each account with a checked phone number, at most 4 tickets for each, and the name on the ticket',
              ],
              ['fast', 'Block everybody who is very fast'],
            ],
            'cost',
            'You can’t see who is a program. But you can make it expensive.',
            {
              fast: fail(0, 'The programs waited for two seconds each, and a girl with quick fingers was blocked.', 'Speed is easy to fake. A thousand phone numbers and a thousand names aren’t.', upset('asha', 'I’m a person!')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'The seller comes', play: glad('ravi', 'He got four') }],
        passed:
          'You never stop them all. You make it not worth it. That is an honest answer, and a good one.',
        say: SAY,
      },
      () => ({ ...MAP, cdn: true }),
    ),
  },
  (p) => {
    const line = p.door === 'random' || p.door === 'time';
    return {
      ...MAP,
      db: p.door === 'big' ? 'big' : 'small',
      cdn: line,
      cache: line,
      names: { tcache: 'The line' },
      coins: { none: 19, big: 16, random: 14, time: 14 }[p.door ?? ''] ?? 10,
    };
  },
  18,
);

export const ticketSale: Level = {
  id: '6.6',
  title: 'Ticket sale',
  place: 'net2',
  minutes: 45,
  fresh: 'A waiting room. You begin with an empty sheet',
  steps: [
    {
      type: 'read',
      title: '“Design the ticket sale for a big concert”',
      text: [
        'Again you go first: a sheet of paper, 20 minutes, aloud.',
        'What the client tells you: 100,000 people come in the first minute, for 500 numbered seats. A seat is held for some minutes while somebody pays. The bank takes ten payments a second.',
      ],
      setup: scene(MAP, phones('9:59')),
      next: 'I have a sheet',
    },
    {
      type: 'explain',
      title: 'Your map, in five lines',
      lead: 'Look at your sheet: what happens to 100,000 people, how is a seat sold once, what if the bank is slow, what does it cost?',
      good: 'In front of everything is a waiting room: a light page in the CDN, and a line in fast memory. I let in only as many people as can pay. A seat is held with a conditional update that ends after some minutes, so nobody sells it twice. If the money comes too late, a job pays it back. The cost is that people wait even when a server is free, and I think they prefer that to an error.',
    },
    {
      type: 'gate',
      title: 'You stand at the gate',
      lead: 'How many people do you let in each second? Half of them buy, and pay five seconds later. The bank takes 10 payments a second. Who waits there for more than 15 seconds loses the seat. Sell all 500 within a minute.',
      fast: 'Too many at once. They reached the bank faster than it can work, waited too long, and lost their seats. Those seats were sold again, and some people are very angry.',
      slow: 'Too slow. The minute is over, and there are empty seats while thousands wait outside.',
      hint: 'The bank takes 10 payments a second, and half of those who come in buy. So how many should come?',
      done: 'All sold, nobody lost a seat. The slowest part, the bank, tells the gate how fast to be. That idea is called **back-pressure**.',
    },
    { type: 'design', design },
    {
      type: 'pick',
      title: 'They push: “How do you prove that no seat was sold twice?”',
      lead: 'After the concert somebody claims it.',
      options: [
        {
          label:
            'The table allows one order for each show and seat, and a job compares payments, orders and seats each hour',
          right: true,
          says: 'Two things: a rule that makes it impossible, and a check that would notice it anyway. Both belong in the answer whenever money is involved.',
        },
        { label: 'Our code is tested', says: 'Good. And if somebody changes the table by hand?' },
        { label: 'We look at the logs', says: 'For 500 seats perhaps. Better to let the table say no.' },
      ],
    },
    {
      type: 'explain',
      title: '“Why do people wait while your servers are bored?”',
      lead: 'The client sees that the servers do almost nothing. He wants to open the gate wide. What do you tell him?',
      good: 'The servers aren’t the slow part, the bank is. If I let in more people than the bank can serve, they get a seat, wait, and lose it again. They would hate us more than for a line that moves. If the bank can do twenty a second tomorrow, I’ll let in twice as many.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'Vaccine places in the first week',
      lead: '40,000 people want one of 3,000 places. The old and the ill go first.',
      facts: [
        decide(
          'who',
          'Who gets the first places?',
          [
            ['groups', 'Groups by age and illness, one after the other. Within a group: a random place'],
            ['fast', 'Whoever is quickest on the page'],
          ],
          'groups',
          'Who is the quickest on a web page? And who needs it most?',
          {
            fast: fail(0, 'All places went to people under 30.', 'A race rewards those who are good at races. Ask what fair means here.', upset('ravi', 'My grandmother?')), // prettier-ignore
          },
          tiny(
            'A lift for ten, fifty people wait.',
            ['The man on crutches first', 'Yes.'],
            ['The fastest', 'He is still on crutches.'],
          ),
        ),
        decide(
          'miss',
          'Somebody has a place, and doesn’t come.',
          [
            ['next', 'The hold ends the evening before, if it isn’t confirmed. The next one gets it'],
            ['empty', 'The place stays empty'],
          ],
          'next',
          'A hold needs an end. Which one is right here?',
          {
            empty: fail(1, '300 places were thrown away.', 'Each thing that is reserved can be forgotten. Say what happens then.', upset('asha', 'I would have come!')), // prettier-ignore
          },
          tiny(
            'A table for eight o’clock, nobody comes.',
            ['At a quarter past it’s free', 'Fair.'],
            ['It stays empty all evening', 'And people wait outside.'],
          ),
        ),
      ],
      waves: [
        { name: 'The first morning', play: glad('ravi', 'She got one') },
        { name: 'Somebody doesn’t come', play: glad('asha', 'They called me!') },
      ],
      passed: 'A line is easy. Deciding who stands where is the real question, and it isn’t yours alone.',
      say: SAY,
    },
    () => ({ cdn: true, cache: true, names: { tcache: 'The line' } }),
  ),
};
