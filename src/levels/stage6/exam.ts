import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, flood, inTurn, onMap, phones, trip } from '../stage5/map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'May answers arrive late if the net dies? Yes, for some minutes.' },
  { move: 'Follow', claim: 'Get the paper, answer, save, finish.' },
  {
    move: 'Place',
    claim: 'Answers are sent five at a time, so one bigger database and its copy can take them.',
  },
  {
    move: 'Break',
    claim: 'All begin in the same minute,',
    reason: 'so the paper is on the phone since yesterday, locked, and only the key comes at ten.',
  },
  {
    move: 'Explain',
    claim: 'Save on the phone first,',
    reason:
      'because an answer must never be lost. The cost: a phone can be changed, so the server checks times.',
  },
];

const design = onMap(
  {
    title: 'An exam for 1,000,000 students',
    lead: 'All begin at ten. Each saves an answer about once a minute. A database does 500 writes a second, a bigger one 5,000.',
    setup: phones('9:59', '9:59'),
    facts: [
      decide(
        'paper',
        'How does the paper get to a million phones at ten sharp?',
        [
          ['ten', 'At ten they all load it from our servers'],
          ['before', 'It’s there since yesterday, locked. At ten a tiny key comes from the CDN'],
          ['open', 'It’s there since yesterday'],
        ],
        'before',
        'What can travel early, and what must stay secret until ten?',
        {
          ten: fail(0, 'A million phones wanted 2 MB in the same second.', 'The big part can come before. Only the secret must be on time, and that’s tiny.', upset('asha', 'It doesn’t load!', flood('x1', 's1', 'lb', 's1'))), // prettier-ignore
          open: fail(0, 'At nine in the evening the paper was on the internet.', 'On their phone means in their hands. Lock it.', upset('ravi', 'Everybody knows the questions')), // prettier-ignore
        },
        tiny(
          'A present for a birthday, by post.',
          ['It comes early, in a locked box. The key comes on the day', 'Perfect.'],
          ['It must arrive on the day', 'With luck.'],
        ),
      ),
      decide(
        'save',
        '16,700 answers a second. How are they saved?',
        [
          ['each', 'Each at once, in one database'],
          ['group', 'The phone keeps them, and sends five at a time. One bigger database'],
          ['split', 'Each at once, in 34 databases split by student'],
        ],
        'group',
        '16,700 divided by five is about 3,300.',
        {
          each: fail(1, 'The database can do 500, and 16,700 came.', 'You did this sum: it needs 34 of them. Or fewer trips.', upset('ravi', 'Did it save?', flood('xdb', 'db', 'lb', 's1', 'db'))), // prettier-ignore
        },
        tiny(
          'You carry 50 books to the next room.',
          ['Five at a time', 'Ten walks.'],
          ['One at a time', 'Fifty walks.'],
        ),
        ['split'],
      ),
      decide(
        'net',
        'At 10:40 the net of one school dies.',
        [
          ['stop', 'Their exam stops'],
          ['on', 'They go on. The phone keeps each answer with its time, and sends them later'],
        ],
        'on',
        'What is worse: a late answer, or a lost one?',
        {
          stop: fail(2, '400 students sat there and cried.', 'Offline is normal, today of all days. The phone has the paper and room for the answers.', upset('asha', 'My answers are gone!')), // prettier-ignore
        },
        tiny(
          'The light goes out while you write.',
          ['Go on by the window', 'The paper is still there.'],
          ['Throw it away', 'What?'],
        ),
      ),
    ],
    waves: [
      { name: 'Ten o’clock', play: glad('asha', 'Question 1 …', inTurn(crowd('cdn'), phones('Q 1', 'Q 1'))) },
      { name: 'A million students write', play: glad('ravi', 'Saved', crowd('lb', 's1', 'db')) },
      { name: 'A school without the net', play: glad('asha', 'I didn’t notice', trip('lb', 's1', 'db')) },
    ],
    passed: 'Early what is big, late what is secret, and first on the phone what must not be lost.',
    others: [
      {
        name: 'Also right: 34 databases by student',
        text: 'Then each answer is safe on the server at once. It costs ten times as much. Split by student, since every question is about one student.',
      },
    ],
    say: SAY,
  },
  (p) => ({ servers: 2, cdn: p.paper !== 'ten', db: p.save === 'group' ? 'big' : 'small' }),
);

export const onlineExam: Level = {
  id: '6.14',
  title: 'Online exam for a million',
  place: 'net2',
  minutes: 45,
  fresh: 'A question you have never seen, on an empty sheet',
  steps: [
    {
      type: 'read',
      title: 'A new question: “An online exam for 1,000,000 students”',
      text: [
        'The last level before the interview hall, and nothing in it is new. Take a sheet of paper and 25 minutes, and speak aloud.',
        'What the client tells you: all begin at ten, for two hours. Each saves an answer about once a minute. No answer may get lost. Schools have bad nets.',
      ],
      setup: phones('9:59', '9:59'),
      next: 'I have a sheet',
    },
    {
      type: 'explain',
      title: 'Your whole answer, in six sentences',
      lead: 'Numbers, requests, data, map, what breaks, what it costs. Then compare.',
      good: 'A million students who save once a minute are about 16,700 writes a second. The paper is the same for all, so it is on the phones since yesterday, locked, and a tiny key comes from the CDN at ten. Answers are saved on the phone first and sent five at a time, about 3,300 a second, which one bigger database with a copy can take. If the net of a school dies, they go on, and the answers come later with their times. If groups weren’t allowed, I would split by student. The cost is that a phone can be changed, so the server checks the times.',
    },
    {
      type: 'sum',
      title: 'Compare your numbers',
      lead: 'Round, and say what you assume.',
      sums: [
        {
          ask: 'A million answers a minute. How many a second?',
          unit: 'a second',
          answer: 16667,
          near: 0.1,
          low: 'A million divided by 60.',
          high: 'A million divided by 60.',
          means: 'About 16,700.',
        },
        {
          ask: 'If five answers travel together: how many writes a second?',
          unit: 'a second',
          answer: 3333,
          near: 0.1,
          low: '16,700 divided by 5.',
          high: '16,700 divided by 5.',
          means:
            'About 3,300. The bigger database does 5,000. One idea on the phone has saved you 33 databases.',
        },
      ],
    },
    { type: 'design', design },
    {
      type: 'pick',
      title: 'They push: “A million phones want the key at ten sharp”',
      lead: 'The key is one line of text, the same for all.',
      options: [
        {
          label: 'It lies in the CDN, and each phone waits a random part of ten seconds before it asks',
          right: true,
          says: 'Same for all: CDN. All at once: jitter. You have both ideas in your pocket now.',
        },
        { label: 'We send it by mail', says: 'A million mails, and some arrive at noon.' },
        { label: 'From the database, it’s tiny', says: 'A million questions in a second, however small the answer is.' }, // prettier-ignore
      ],
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'Blood donors, found in an emergency',
      lead: 'A hospital needs a rare blood group within the hour. 200,000 donors in the city, a few requests a day.',
      facts: [
        decide(
          'size',
          'What do the numbers say?',
          [
            ['small', 'A few requests a day: one server, one database, an index by square and group'],
            ['big', '200,000 donors: fast memory, a queue and ten servers'],
          ],
          'small',
          'Count the requests, not the donors.',
          {
            big: fail(0, 'Ten servers wait for three requests a day.', '200,000 rows are little. Uber’s map, without Uber’s crowd.', upset('ravi', 'For three a day?')), // prettier-ignore
          },
          tiny(
            'A key cupboard with 200 keys, opened twice a day.',
            ['One cupboard', 'Yes.'],
            ['Ten', 'Why?'],
          ),
        ),
        decide(
          'private',
          'The hospital finds twelve donors nearby. What does it see?',
          [
            ['ask', 'Nothing yet. The donors are asked, and only a yes shares a phone number'],
            ['all', 'Names, addresses and phone numbers'],
          ],
          'ask',
          'Health and address of a person. Who decides about that?',
          {
            all: fail(1, 'A list of twelve people with their blood group was passed around.', 'The donor decides, each time. Ask first, then share as little as possible.', upset('asha', 'Who gave you my number?')), // prettier-ignore
          },
          tiny(
            '“Do you have Asha’s number?”',
            ['“I’ll ask her to call you”', 'Kind.'],
            ['“Here you are”', 'Asha isn’t pleased.'],
          ),
        ),
      ],
      waves: [
        { name: 'An emergency', play: glad('ravi', 'Twelve were asked, four come', trip('s1', 'db')) },
        { name: 'A donor’s phone rings', play: glad('asha', 'Yes, I’m coming') },
      ],
      passed: 'Small numbers, big care. Not each design question is about a crowd.',
      say: SAY,
    },
    (p) => (p.size === 'big' ? { servers: 2, cache: true, queue: true } : { names: { tdb: 'Donors' } }),
  ),
};
