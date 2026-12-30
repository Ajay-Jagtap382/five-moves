import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, dies, flood, inTurn, onMap, phones, scene, trip } from '../stage5/map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Do links end, do owners want to see how often they are opened, may codes be guessed?' }, // prettier-ignore
  { move: 'Follow', claim: 'Create: make a code, save it, return it. Open: find the code, send the browser on.' }, // prettier-ignore
  {
    move: 'Place',
    claim: 'One table by code, and one cache,',
    reason: 'because a few links get most of the opens.',
  },
  { move: 'Break', claim: 'Two servers make the same code, and the database refuses the second.' },
  {
    move: 'Explain',
    claim: 'Random codes,',
    reason:
      'because they are hard to guess. The cost is a rare second try. Counted codes never clash, but anybody can walk through them.',
  },
];
const parts = (p: Record<string, string>) => ({
  servers: p.boxes === 'single' ? 1 : 2,
  cache: p.boxes === 'cache' || p.boxes === 'single',
  db: p.boxes === 'big' ? ('big' as const) : ('small' as const),
  names: { tdb: 'Links' },
});

const design = onMap(
  {
    title: 'The map: 3,600 opens a second',
    lead: 'At the peak 3,600 people open links, and 36 make new ones. If a server stops, links must go on working. They can pay 16 coins.',
    setup: phones('go/x7'),
    facts: [
      decide(
        'boxes',
        'Which map do you draw?',
        [
          ['plain', 'Two servers, a database: 10 coins'],
          ['single', 'One server, a cache, a database: 8 coins'],
          ['cache', 'Two servers, a cache, a database: 11 coins'],
          ['big', 'Two servers and a bigger database: 16 coins'],
        ],
        'cache',
        'A server does 5,000, a database 500, a cache 50,000. Compare each with 3,600.',
        {
          plain: fail(0, 'The database got 3,600 opens, and can do 500.', 'Reading is a hundred times more common than writing here. Something must stand in front.', upset('asha', 'The link is dead!', flood('xdb', 'db', 'lb', 's1', 'db'))), // prettier-ignore
          single: fail(1, 'The one server stopped, and with it every link in the world.', 'Links are printed on posters. They can’t wait.', upset('ravi', 'It’s on 10,000 posters!', dies())), // prettier-ignore
        },
        tiny(
          'A phone book with ten names that everybody asks for.',
          ['Write the ten on a card at the front', 'Most people never open the book.'],
          ['Open the book each time', 'And turn the pages 3,600 times.'],
        ),
        ['big'],
      ),
      decide(
        'code',
        'How does a server make a new code?',
        [
          ['hope', 'Random, seven signs, and save it'],
          ['unique', 'Random, seven signs, and the table allows each code only once'],
          ['count', 'The next number: 1001, 1002, 1003 …'],
          ['blocks', 'Each server gets its own block of numbers, and mixes them up'],
        ],
        'unique',
        'Two servers each need a new code at the same moment. Who makes sure that they differ?',
        {
          hope: fail(2, 'Two people got the same code. One poster for a wedding now leads to a shop for tyres.', 'It happens rarely, and with a million links a day, “rarely” is every week. Let the database refuse the second one.', upset('asha', 'Tyres?!')), // prettier-ignore
          count: fail(3, 'A boy tried 1004, 1005, 1006, and read private invitations.', 'Numbers in a row never clash, but anybody can walk through them.', upset('ravi', 'That was private!')), // prettier-ignore
        },
        tiny(
          'Two teachers give out locker numbers at two desks.',
          ['One list hangs between them. Taken is taken', 'No two pupils share one.'],
          ['Each thinks of a number', 'One day it’s the same.'],
        ),
        ['blocks'],
      ),
      decide(
        'send',
        'The owner wants to see how often the link is opened. How do you send the browser on?',
        [
          ['301', '301: “moved for ever”'],
          ['302', '302: “for now, look there”'],
        ],
        '302',
        'What will the browser do the second time?',
        {
          301: fail(4, 'The counter shows 1. In truth she opened it forty times.', 'With 301 the browser remembers, and never asks you again. So you can’t count, and you can’t end the link either.', upset('ravi', 'Only one click?')), // prettier-ignore
        },
        tiny(
          'A friend asks you each day where the shop is. You want to know how often he goes.',
          ['“Ask me tomorrow again”', 'You can count.'],
          ['“It’s always there, remember it”', 'You never hear from him.'],
        ),
      ),
    ],
    waves: [
      { name: '3,600 opens a second', play: inTurn(crowd('lb', 's1', 'cache'), glad('asha', 'It opens')) },
      { name: 'A server dies', play: inTurn(dies(), trip('lb', 's2'), glad('ravi', 'The posters work')) },
      { name: 'Two servers want a code at once', play: glad('asha', 'go/x7Kp2aQ', trip('lb', 's2', 'db')) },
      { name: 'A curious boy', play: glad('ravi', 'He finds nothing') },
      { name: 'The owner counts', play: glad('ravi', '40 opens') },
    ],
    passed: 'Small table, big crowd of readers, and one rule in the database. That is the whole system.',
    others: [
      {
        name: 'Also right: the bigger database, 16 coins',
        text: 'Then there is no cache that can die or be old. Say the honest thing too: a real database that finds a row by its key may well do 3,600 a second. You would measure before you pay for it.',
      },
      {
        name: 'Also right: blocks of numbers',
        text: 'Server 1 gets 1 to 1,000, server 2 gets 1,001 to 2,000. They never clash and never ask. Mix the numbers up, so that nobody can guess the next one.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Links that work only once',
        lead: 'A link to reset a password. After the first open it must be dead.',
        facts: [
          decide(
            'once',
            'What happens when it is opened?',
            [
              ['update', 'The database sets it to “used”, only if it isn’t yet'],
              ['cache', 'The cache finds it quickly, as always'],
            ],
            'update',
            'Two opens in the same second. Who says yes once?',
            {
              cache: fail(0, 'It worked twice. The second one was a thief.', 'The cache still had the old answer. Something that may happen once is a conditional update, as in 5.6.', upset('asha', 'Who changed my password?!')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'Opened twice', play: glad('asha', 'Only I got in') }],
        passed: 'One new sentence from the client, and the cache must go. Always ask what may be old.',
        say: SAY,
      },
      () => ({ servers: 2, names: { tdb: 'Links' } }),
    ),
  },
  parts,
  16,
);

export const shortLinks: Level = {
  id: '6.1',
  title: 'URL shortener',
  place: 'net2',
  minutes: 40,
  fresh: 'Your first big system: numbers, requests, tables, map, deep dive',
  steps: [
    {
      type: 'read',
      title: '“Design a service for short links”',
      text: [
        'A long address goes in, `go/x7Kp2aQ` comes out. Whoever opens the short one lands on the long one. It’s the most common first question in HLD rounds.',
        'From now on each level goes like the real interview: **ask, numbers, requests and tables, map, deep dive, explain**. You know all the parts.',
      ],
      setup: scene({ servers: 2, names: { tdb: 'Links' } }, phones('go/x7')),
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Four questions',
      lead: 'Which answers change your design?',
      pick: 4,
      own: { lead: 'First write one of your own.', compare: 'Would another answer change the design? Good.' },
      questions: [
        { ask: 'How many new links a day, and how often is each opened?', answer: 'A million a day. Each about 100 times.', useful: true }, // prettier-ignore
        { ask: 'Do links end?', answer: 'Some do. The owner chooses.', useful: true },
        { ask: 'Does the owner want to see how often it’s opened?', answer: 'Yes, very much.', useful: true }, // prettier-ignore
        { ask: 'May people guess codes?', answer: 'Better not. Some are private.', useful: true },
        { ask: 'Shall the page have a dark mode?', answer: 'There is no page.', useful: false },
        { ask: 'Who are your competitors?', answer: 'Does that change the table?', useful: false },
      ],
    },
    {
      type: 'sum',
      title: 'Numbers: two minutes',
      lead: 'A million new links a day, each opened 100 times. The busiest hour is three times the average. Round as you like.',
      sums: [
        {
          ask: 'New links a second, on average?',
          unit: 'a second',
          answer: 11.6,
          near: 0.2,
          low: 'A million divided by 86,400 seconds.',
          high: 'A million divided by 86,400 seconds.',
          means: 'About 12, and 36 at the peak. Writing is no problem at all.',
        },
        {
          ask: 'Opens a second at the peak? 12 × 100 × 3',
          unit: 'a second',
          answer: 3600,
          near: 0.12,
          low: '12 new ones, each opened 100 times, times three.',
          high: '12 new ones, each opened 100 times, times three.',
          means: '3,600. So this system is about reading.',
        },
        {
          ask: 'One link is about 500 bytes. How many GB after five years? (1,825 days, half a GB a day)',
          unit: 'GB',
          answer: 912.5,
          near: 0.12,
          low: '1,825 days times 0.5 GB.',
          high: '1,825 days times 0.5 GB.',
          means: 'About 900 GB. One database can hold that. No sharding, and you can say why.',
        },
      ],
    },
    {
      type: 'pick',
      title: 'How long must a code be?',
      lead: 'A code uses a to z, A to Z and 0 to 9. That is 62 signs. In five years you make about 1.8 billion links.',
      options: [
        { label: 'Four signs', says: '62 × 62 × 62 × 62 is about 15 million. Full after two weeks.' },
        {
          label: 'Seven signs',
          right: true,
          says: 'About 3.5 trillion. So nearly all codes are free, a clash is rare, and guessing is hopeless.',
        },
        { label: 'Thirty signs, to be safe', says: 'Then it isn’t a short link any more.' },
      ],
    },
    {
      type: 'write',
      title: 'Requests: write the first one',
      lead: 'Two requests are enough. Opening is `GET /x7Kp2aQ`. Write the one that **makes** a new link. The things are called `links`.',
      before: '',
      after: '',
      indent: '',
      accept: [/^POST\/links$/i],
      slips: [
        { test: /^GET/i, says: 'GET only reads. You make something new.' },
        {
          test: /^PUT/i,
          says: 'PUT is for something whose address you know already. The server makes the code.',
        },
        { test: /^POST\/link$/i, says: 'Nearly. We name the things in the plural.' },
        { test: /^POST\/(create|new|make|add)/i, says: 'POST already says “make”. The address only names the things.' }, // prettier-ignore
      ],
      hint: 'As in 4.2: the word for “make a new one”, then the things.',
      answer: 'POST /links',
      means:
        'It carries the long address, and gives back the code. The table is just as small: code, address, owner, end.',
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      move: 'Break',
      title: 'They push: “One link gets famous in a minute”',
      lead: 'A film star posts it. Now one code gets 100,000 opens a second, and a cache can do 50,000.',
      options: [
        {
          label: 'Each server keeps this one code in its own memory for a few seconds',
          right: true,
          says: 'Then the cache sees one question from each server, and no more. The star’s link may be a few seconds old. Who cares?',
        },
        { label: 'More copies of the database', says: 'The question never gets that far. The cache is what gives way.' }, // prettier-ignore
        { label: 'Split the links over ten caches', says: 'All the opens are for one code. It is in one of the ten, and that one falls.' }, // prettier-ignore
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'The first five minutes, in your words',
      lead: 'Numbers, requests, table, map. Write as you would speak.',
      good: 'I assume a million new links a day, each opened a hundred times. That is about 12 writes and 1,200 reads a second, three times that at the peak, so reading is what matters. There are two requests: POST links, and GET with the code. One table: code, address, owner, end. In front of it two servers and a cache, because a few links get most opens. The code is random, seven signs, and the database refuses one that exists.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'Short codes for shared photos',
      lead: 'Families share photos by a code. A code ends after a week. 50,000 new ones a day.',
      facts: [
        decide(
          'end',
          'How does a code end after a week?',
          [
            ['date', 'Each has an end date, and every open compares it with now'],
            ['job', 'A job deletes the old ones on Sundays'],
          ],
          'date',
          'A code ends on Tuesday. Who opens it on Friday?',
          {
            job: fail(0, 'On Friday it still worked.', 'Cleaning up is good for the space. But the truth is the date, and each open looks at it.', upset('ravi', 'It should be closed!')), // prettier-ignore
          },
          tiny(
            'Milk in the fridge.',
            ['Look at the date before you drink', 'Safe.'],
            ['Mother cleans the fridge on Sundays', 'It’s Friday.'],
          ),
        ),
        decide(
          'safe',
          'The photos are private. Is a random code enough?',
          [
            ['both', 'No, the family also logs in'],
            ['code', 'Yes, nobody can guess it'],
          ],
          'both',
          'An aunt sends the code to her whole choir.',
          {
            code: fail(1, 'The choir has seen the baby in the bath.', 'Hard to guess isn’t the same as secret. It is 5.10 again.', upset('asha', 'The whole choir?!')), // prettier-ignore
          },
          tiny(
            'A house with a hidden door.',
            ['And a lock', 'Good.'],
            ['No lock, it’s hidden', 'Until somebody tells.'],
          ),
        ),
      ],
      waves: [
        { name: 'Friday', play: glad('ravi', '“This link has ended”') },
        { name: 'The aunt passes it on', play: glad('asha', 'Only the family can see it') },
      ],
      passed: 'The end is in the data, and a code is an address, not a key.',
      say: SAY,
    },
    () => ({ files: true, names: { tdb: 'Codes' } }),
  ),
};
