import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, flood, onMap } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How many views a day, and how busy is the busiest hour?' },
  {
    move: 'Follow',
    claim: 'I assume a million views a day. That is about 12 a second, and maybe 120 at the peak.',
  },
  { move: 'Place', claim: 'One database can do that.', reason: 'So I won’t split anything yet.' },
  { move: 'Break', claim: 'If it is a hundred times bigger, my design changes, and I’ll show where.' },
  {
    move: 'Explain',
    claim: 'I round hard, and say so,',
    reason: 'because the number only has to choose the design. The cost is that I must measure later.',
  },
];

const design = onMap(
  {
    title: 'Will one server do?',
    lead: '116 taps a second at the peak. A server can do 5,000, a database 500. A short stop is fine for this client, who can pay 12 coins.',
    facts: [
      decide(
        'servers',
        'How many servers?',
        [
          ['one', 'One: 3 coins'],
          ['ten', 'Ten, we may grow: 30 coins'],
          ['two', 'Two, so that one may stop: 6 coins'],
        ],
        'one',
        'How many taps can one do? And how many come?',
        {
          ten: fail(2, 'Ten servers, and each does 12 taps a second.', '“We may grow” is not a number. You aren’t gonna need it, and that is true for machines too.', upset('ravi', '34 coins?!')), // prettier-ignore
        },
        tiny(
          'Three guests for dinner.',
          ['One table', 'With room to spare.'],
          ['Ten tables, more may come', 'And nine stay empty.'],
        ),
        ['two'],
      ),
      decide(
        'peak',
        'You planned for 12 a second. When is it busiest?',
        [
          ['flat', 'It’s always 12'],
          ['peak', 'In the evening, perhaps ten times that'],
        ],
        'peak',
        'Do people tap at four in the night?',
        {
          flat: fail(1, 'At nine in the evening it was slow, and you had no idea why.', 'A day has a night. Plan for the busy hour, not for the average.', upset('asha', 'Hello?', crowd('s1', 'db'))), // prettier-ignore
        },
        tiny(
          'A restaurant has 48 guests in a day.',
          ['Most come at eight', 'You need many tables then.'],
          ['Two each hour', 'One small table?'],
        ),
      ),
    ],
    waves: [
      { name: 'A normal hour', play: glad('asha', 'Quick') },
      { name: 'Nine in the evening', play: glad('ravi', 'Quick too', crowd('s1', 'db')) },
      { name: 'The bill comes', play: glad('ravi', '7 coins. Nice') },
    ],
    passed: 'The number said: one is enough. That is a design decision too, and a good one.',
    others: [
      {
        name: 'Also right: two servers',
        text: 'Not for speed, but so that one may stop. Say it in these words, since interviewers listen for the difference.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'The same shop, a hundred times bigger',
        lead: 'Now 11,600 taps a second come at the peak. No limit for coins.',
        facts: [
          decide(
            'first',
            'What falls first, with two servers and one database?',
            [
              ['db', 'The database, at 500'],
              ['servers', 'The servers, at 10,000'],
            ],
            'db',
            'Compare each part with 11,600.',
            {
              servers: fail(0, 'Four more servers, and it is as slow as before.', 'The database fell at 500, long before the servers felt anything.', upset('ravi', 'Still slow!', flood('xdb', 'db', 'lb', 's1', 'db'))), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: '11,600 taps', play: glad('asha', 'You looked in the right place') }],
        passed: 'Find the weakest part first. What to do about it comes in the next level.',
        say: SAY,
      },
      () => ({ servers: 2 }),
    ),
  },
  (p) => ({ servers: { one: 1, two: 2, ten: 10 }[p.servers ?? 'one'] }),
  12,
);

export const numbers: Level = {
  id: '4.7',
  title: 'Rough numbers',
  place: 'net',
  minutes: 25,
  fresh: 'Four small sums that choose a design',
  steps: [
    {
      type: 'read',
      title: '“Will one server do?”',
      text: [
        'You can’t answer that with a feeling. In every HLD interview there is a moment for rough numbers. Two minutes, one division, and you round.',
        'Use the calculator of your phone, or type a sum here. `1000000 / 86400` works.',
      ],
    },
    {
      type: 'sum',
      move: 'Ask',
      title: 'From a day to a second',
      lead: 'The client says: “A million views a day.”',
      sums: [
        {
          ask: 'How many seconds has a day? 24 hours, 60 minutes, 60 seconds',
          unit: 'seconds',
          answer: 86400,
          near: 0.16,
          low: 'Did you multiply all three? 24 × 60 × 60.',
          high: 'Too many. 24 × 60 × 60.',
          means: '86,400. In interviews, say “about 100,000”. That is easier to divide by, and close enough.',
        },
        {
          ask: 'A million views a day. How many in a second?',
          unit: 'a second',
          answer: 11.6,
          near: 0.2,
          low: 'More than that. A million divided by 86,400.',
          high: 'Fewer. A million divided by 86,400.',
          means: 'About 12. A million sounds like a lot, and it is 12 taps a second.',
        },
        {
          ask: 'The busy hour is ten times the average. How many then?',
          unit: 'a second',
          answer: 116,
          near: 0.2,
          low: 'Ten times 12.',
          high: 'Only ten times.',
          means: 'About 120. Always plan for the peak. “Ten times” is my assumption, and I say so.',
        },
      ],
    },
    {
      type: 'sum',
      title: 'From one to all',
      lead: 'And how much space? One order is about 1 KB: a page of text.',
      sums: [
        {
          ask: 'A million orders of 1 KB. How many GB? (1 GB is a million KB)',
          unit: 'GB',
          answer: 1,
          near: 0.1,
          low: 'A million times 1 KB is a million KB. How many GB is that?',
          high: 'Look again: 1 GB is a million KB.',
          means: 'One GB. Your phone has a hundred times more. So orders are no problem for years.',
        },
        {
          ask: 'A million photos of 2 MB. How many TB? (1 TB is a million MB)',
          unit: 'TB',
          answer: 2,
          near: 0.1,
          low: 'A million times 2 MB is two million MB.',
          high: 'Look again: 1 TB is a million MB.',
          means: 'Two TB, two thousand times more than the orders. Photos are the big ones. Always.',
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'Your yardstick card',
      text: [
        '**Server** 5,000 simple taps a second. **Database** 500 simple reads or writes. **Bigger database** 5,000. **Cache** 50,000.',
        'These are the game’s own numbers, made so that sums are easy. They are not measurements, and real machines often do more. In an interview, say: “I assume 5,000 a second for one server, and I would test it.”',
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'The interviewer: “How many servers do you need?”',
      lead: 'Answer with your numbers. Say what you assume.',
      good: 'I assume a million views a day. That is about 12 a second, and perhaps 120 in the busy hour. One server can do thousands of simple requests, so one is enough for speed. I would take two, so that one may stop. If you tell me it is a hundred times more, the database is the first part that I would look at.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'A school keeps its exam papers',
      lead: '1,000 pupils, 6 papers a year, each scanned: 1 MB. They must be kept for ten years.',
      facts: [
        decide(
          'space',
          'How much space is that in ten years?',
          [
            ['60gb', 'About 60 GB'],
            ['6tb', 'About 6 TB'],
          ],
          '60gb',
          '1,000 × 6 × 1 MB is one year.',
          {
            '6tb': fail(0, 'They bought a cupboard full of disks.', '6,000 MB a year is 6 GB. Ten years: 60 GB. That fits on a phone.', upset('ravi', 'For this?')), // prettier-ignore
          },
          tiny(
            '10 pupils, 1 paper, 1 MB. Ten years?',
            ['100 MB', 'Right.'],
            ['10 GB', 'That is a hundred times too much.'],
          ),
        ),
        decide(
          'taps',
          'How many people open them in a second?',
          [
            ['none', 'Almost nobody. One server is plenty'],
            ['many', 'Many. We need a load balancer'],
          ],
          'none',
          'When did you last look at an old exam?',
          {
            many: fail(1, 'Two servers wait for one teacher.', 'Here space is the question, not speed. Ask which number matters.', upset('asha', 'I come once a month')), // prettier-ignore
          },
          tiny('A cellar with old papers.', ['One door', 'Two visits a year.'], ['Ten doors', 'For whom?']),
        ),
      ],
      waves: [
        { name: 'Ten years later', play: glad('ravi', 'Still half empty') },
        { name: 'A Monday', play: glad('asha', 'Found it. Thanks') },
      ],
      passed: 'First ask which number matters: taps or space. Then one line of maths.',
      say: SAY,
    },
    () => ({ files: true }),
  ),
};
