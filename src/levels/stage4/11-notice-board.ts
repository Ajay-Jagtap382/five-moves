import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, dies, onMap, phones, inTurn, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Who may post? Teachers. How many parents? 2,000, mostly at eight.' },
  { move: 'Follow', claim: 'A teacher posts, a parent opens the page.' },
  { move: 'Place', claim: 'One table of notices, found by class.' },
  {
    move: 'Break',
    claim: 'A notice for two classes,',
    reason: 'so the link between notice and class needs a table of its own.',
  },
  {
    move: 'Explain',
    claim: 'The smallest design,',
    reason: 'because three taps a second is easy. The cost is that the board is down when the server is.',
  },
];

const design = onMap(
  {
    title: 'The whole design, alone',
    lead: 'About 3 taps a second. A short stop is fine. They can pay 9 coins.',
    setup: phones('7B'),
    facts: [
      decide(
        'map',
        'Which machines?',
        [
          ['one', 'One server, one database: 7 coins'],
          ['two', 'Two servers, one database: 10 coins'],
          ['full', 'Two servers, a cache, a CDN: 13 coins'],
        ],
        'one',
        'Three taps a second. How many can one server do?',
        {
          two: fail(3, '10 coins. The school can pay 9.', 'They said that a short stop is fine. Believe your client.', upset('ravi', 'We need chairs, not servers')), // prettier-ignore
          full: fail(3, '13 coins, for three taps a second.', 'You showed all that you know. An interviewer wants what the client needs.', upset('ravi', 'We need chairs, not servers')), // prettier-ignore
        },
        tiny('A lamp for one desk.', ['One lamp', 'Bright.'], ['A stadium light', 'And its bill.']),
      ),
      decide(
        'request',
        'A parent of class 7B opens the board.',
        [
          ['class', '`GET /notices?class=7B`'],
          ['all', '`GET /notices`, and the phone picks'],
          ['post', '`POST /notices?class=7B`'],
        ],
        'class',
        'The phone needs one class. And does it read or write?',
        {
          all: fail(0, 'Every parent reads about every class. Also about the child who is ill.', 'It is too much, and it isn’t their business.', upset('asha', 'Who is that boy?')), // prettier-ignore
          post: fail(0, 'Each look makes an empty notice.', 'POST makes something new. She only reads.', upset('asha', 'Forty empty ones')), // prettier-ignore
        },
        tiny(
          'You ask for your own post.',
          ['“For house 7, please”', 'Three letters.'],
          ['“Give me all”', 'That isn’t yours.'],
        ),
      ),
      decide(
        'rights',
        'Who may post? Where is that checked?',
        [
          ['server', 'On the server: is this user a teacher?'],
          ['app', 'Parents don’t see the button'],
        ],
        'server',
        'You had this with reviews.',
        {
          app: fail(1, '“No school tomorrow!”, wrote a boy from 7B.', 'He sent the request without the app.', upset('ravi', 'Where is everybody?')), // prettier-ignore
        },
        tiny('A door with a sign.', ['A lock', 'It holds.'], ['A sign', 'It asks nicely.']),
      ),
      decide(
        'two',
        'A notice for 7A and 7B.',
        [
          ['cell', 'The text “7A, 7B” in one cell'],
          ['copy', 'Two notices with the same text'],
          ['table', 'A table notice_classes: one row for each pair'],
        ],
        'table',
        'Many on both sides. You had this with doctors and visits.',
        {
          cell: fail(2, 'The parents of 7B see nothing.', 'The question was: class = 7B. The cell says “7A, 7B”, and that isn’t equal.', upset('asha', 'We have no notices?')), // prettier-ignore
          copy: fail(2, 'She corrected one of the two. 7A comes at nine, 7B at ten.', 'Two copies of one fact.', upset('asha', 'Nine or ten?', phones('9:00', '10:00'))), // prettier-ignore
        },
        tiny(
          'One trip, two classes.',
          ['Two lines: trip and 7A, trip and 7B', 'Easy to find from both sides.'],
          ['One line: trip, “7A and 7B”', 'Try to search that.'],
        ),
      ),
    ],
    waves: [
      { name: 'Eight in the morning', play: inTurn(crowd('s1', 'db'), glad('asha', 'Only 7B. Good')) },
      { name: 'A boy from 7B tries to post', play: glad('ravi', 'Nice try') },
      { name: 'A trip for 7A and 7B', play: glad('asha', 'Nine, for both', phones('9:00')) },
      { name: 'The bill comes', play: glad('ravi', '7 coins. That’s fine') },
    ],
    passed: 'Number, request, table, map. That is a whole HLD answer, and a small one was right.',
    others: [
      {
        name: 'Say this too: what you left out',
        text: '“If a stop is not fine, I add a second server. If the whole city uses it, I add a cache.” One sentence each. It shows that you know, without building it.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'A poll with one vote for each person',
        lead: '“Where do we go on the school trip?” 2,000 people vote in an hour.',
        facts: [
          decide(
            'once',
            'How do you keep it to one vote?',
            [
              ['unique', 'A unique rule on user and poll'],
              ['look', 'The server looks first'],
            ],
            'unique',
            'Two taps at one moment.',
            {
              look: fail(0, 'Ravi voted twice, with a fast finger.', 'Look, then write: two steps again.', upset('asha', '2,001 votes?')), // prettier-ignore
            },
          ),
          decide(
            'count',
            'How do you show the result?',
            [
              ['rows', 'Count the rows when somebody looks'],
              ['cell', 'A counter: read it, add one, write it'],
            ],
            'rows',
            '2,000 rows. Is counting hard for a computer?',
            {
              cell: fail(1, '2,000 voted, and it says 1,940.', 'Two read the same number, and one vote is lost. Counting 2,000 rows takes no time.', upset('ravi', 'Mine is missing!')), // prettier-ignore
            },
          ),
        ],
        waves: [
          { name: 'A fast finger', play: glad('asha', 'One vote each') },
          { name: 'The result', play: glad('ravi', 'The sea wins!') },
        ],
        passed: 'A rule in the table, and no counter that can go wrong.',
        say: SAY,
      },
      () => ({}),
    ),
  },
  (p) => ({
    servers: p.map === 'two' || p.map === 'full' ? 2 : 1,
    cache: p.map === 'full',
    cdn: p.map === 'full',
  }),
  9,
);

export const noticeBoard: Level = {
  id: '4.11',
  title: 'A school notice board',
  place: 'net',
  minutes: 35,
  fresh: 'A question you have never seen: your first whole HLD answer',
  steps: [
    {
      type: 'read',
      title: 'A new question: “Design a notice board for our school”',
      text: [
        'No new words, and all five moves. An HLD answer always leaves four things on the board: **numbers, requests, tables, map**.',
        'Say each move aloud before you tap.',
      ],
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
        { ask: 'How many people use it, and when?', answer: '2,000 parents, most at eight.', useful: true },
        { ask: 'Who may post?', answer: 'Teachers only.', useful: true },
        { ask: 'What colour is the school?', answer: 'Yellow.', useful: false },
        { ask: 'May it stop for ten minutes?', answer: 'Yes. We have paper, too.', useful: true },
        { ask: 'Can one notice be for several classes?', answer: 'Sometimes, for trips.', useful: true },
        { ask: 'Who is the best teacher?', answer: 'I can’t say.', useful: false },
      ],
    },
    {
      type: 'sum',
      title: 'Your number',
      lead: 'Eight o’clock: 2,000 parents open it within ten minutes.',
      sums: [
        {
          ask: 'How many taps a second is that?',
          unit: 'a second',
          answer: 3.33,
          near: 0.25,
          low: 'Ten minutes are 600 seconds. 2,000 divided by 600.',
          high: 'Ten minutes are 600 seconds. 2,000 divided by 600.',
          means: 'About 3. Remember that when somebody wants to sell you a cache.',
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'write',
      title: 'What does the server ask?',
      lead: "The notices of class 7B. The table `notice_classes` has a column `class`. Text stands in single quotes: `'7B'`.",
      before: '-- all rows for class 7B',
      after: '',
      indent: '',
      accept: [/^SELECT\*FROM notice_classes WHERE class=['"]7B['"];$/i],
      slips: [
        { test: /class=7B/i, says: "It is a text, so it needs quotes: `'7B'`." },
        { test: /FROM notices/i, says: 'The class is not in `notices` any more. It has a table of its own.' },
        { test: /==/, says: 'In SQL one `=` compares.' },
        { test: /['"]$/, says: 'Nearly. The line ends with a `;`.' },
      ],
      hint: 'As in 4.4: SELECT * FROM … WHERE … = …;',
      answer: "SELECT * FROM notice_classes WHERE class = '7B';",
      means: 'Each row points to one notice. With an index on class, it finds them at once.',
      play: glad('asha', 'Nine o’clock', trip('s1', 'db')),
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Now you: the whole answer, in five sentences',
      lead: 'Number, request, table, map, and what it costs.',
      good: 'About three taps a second at eight o’clock, so one server and one database are enough. Parents read with GET notices for their class, and teachers write with POST, which the server checks. Notices have a table, and a second table links them to classes, since one notice can be for several. The cost is that the board is down when the server is, and you said that is fine. If that changes, I add a second server and a load balancer.',
    },
    { type: 'say', title: 'And once more, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'Renew a bus pass online',
      lead: '500 people a day. She pays for a month, and the pass goes on for a month.',
      facts: [
        decide(
          'renew',
          'What happens in the table?',
          [
            ['row', 'A new row: this pass, from, until, paid'],
            ['change', 'The old end date is changed'],
          ],
          'row',
          'In June she asks: “Did I have a pass in March?”',
          {
            change: fail(0, 'Nobody can say if she had one in March.', 'You wrote over the past. A renewal is a new fact.', upset('asha', 'I had one! Really!')), // prettier-ignore
          },
          tiny(
            'You pay rent each month.',
            ['A line for each month', 'You can prove it.'],
            ['One line “paid”, changed each month', 'And March?'],
          ),
        ),
        decide(
          'power',
          'The payment has come. Then the power fails, before the new row is saved.',
          [
            ['plan', 'The row was there before, as “waiting”'],
            ['after', 'The row is saved after the payment'],
          ],
          'plan',
          'Write down what you plan, before you do it.',
          {
            after: fail(1, 'She paid, and has no pass.', 'Nothing in your tables knows about her. Same as in 4.9.', upset('asha', 'I paid!', dies('xdb', 'db'))), // prettier-ignore
          },
          tiny(
            'You send a parcel.',
            ['Write it in the book, then send it', 'You can look for it.'],
            ['Send it, then write', 'What parcel?'],
          ),
        ),
      ],
      waves: [
        { name: '“And in March?”', play: glad('asha', 'See? March') },
        { name: 'The power fails', play: glad('asha', 'They found it') },
      ],
      passed: 'New facts are new rows, and plans are written down before they are done.',
      say: SAY,
    },
    () => ({}),
  ),
};
