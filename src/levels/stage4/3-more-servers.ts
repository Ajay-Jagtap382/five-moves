import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, dies, flood, onMap, phones, inTurn, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'May the shop stop for a minute? No.' },
  { move: 'Follow', claim: 'A tap can land on either server.' },
  { move: 'Place', claim: 'So neither keeps anything of its own. The basket goes to the database.' },
  {
    move: 'Break',
    claim: 'One dies. The load balancer notices,',
    reason: 'because the health check fails, and sends taps to the other.',
  },
  {
    move: 'Explain',
    claim: 'Servers that keep nothing,',
    reason: 'because any of them can then take the next tap. The cost is one more read for the basket.',
  },
];
const servers = (p: Record<string, string>) => ({
  servers: p.second === 'two' ? 2 : 1,
  strong: p.second === 'strong',
  cache: p.basket === 'memory',
});

const design = onMap(
  {
    title: 'The shop must not stop',
    lead: 'The client: “Last week the server stopped at noon. We lost the day.” They can pay 12 coins a day.',
    facts: [
      decide(
        'second',
        'What do you do about the one server?',
        [
          ['strong', 'A stronger one: 6 coins'],
          ['two', 'A second one, and a load balancer: 3 coins more'],
          ['pray', 'Start it again quickly when it stops'],
        ],
        'two',
        'It is strong. And what if it stops?',
        {
          strong: fail(1, 'The strong server stopped too.', 'One is one. It carries more, and when it falls, everything falls.', upset('ravi', 'Closed again?', dies())), // prettier-ignore
          pray: fail(1, 'It took eleven minutes.', 'Somebody had to wake up first.', upset('ravi', 'Closed again?', dies())), // prettier-ignore
        },
        tiny(
          'You must be at the airport at five.',
          ['Two alarm clocks', 'One may fail.'],
          ['One very loud one', 'Its battery is empty.'],
        ),
      ),
      decide(
        'basket',
        'Asha puts a shoe in her basket. Where is the basket?',
        [
          ['server', 'In the memory of the server that got the tap'],
          ['db', 'In the database'],
          ['memory', 'In a fast memory that both servers use: 1 coin'],
        ],
        'db',
        'The next tap may go to the other server.',
        {
          server: fail(2, 'Her basket is empty.', 'The first tap went to server 1, the next to server 2. Server 2 has never heard of a basket.', upset('asha', 'Where is my shoe?', inTurn(trip('lb', 's1'), trip('lb', 's2'), phones('0')))), // prettier-ignore
        },
        tiny(
          'A hotel with two receptions. You leave your key.',
          ['It goes on one board for both', 'Either can give it back.'],
          ['It goes in the pocket of the man at desk 1', 'He is at lunch.'],
        ),
        ['memory'],
      ),
    ],
    waves: [
      { name: 'A normal morning', play: inTurn(crowd('lb', 's1', 'db'), glad('asha', 'Good morning')) },
      { name: 'Server 1 stops at noon', play: inTurn(dies(), trip('lb', 's2', 'db'), glad('ravi', 'I noticed nothing')) }, // prettier-ignore
      { name: 'Her next tap lands on server 2', play: glad('asha', 'My shoe is still there', trip('lb', 's2', 'db')) }, // prettier-ignore
    ],
    passed: 'Two servers that keep nothing of their own. Either may stop, and nobody notices.',
    others: [
      {
        name: 'Also right: a fast memory for the baskets',
        text: 'Quicker than the database, and one coin more. If that memory stops, all baskets are lost. For baskets many shops accept that.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Two ticket counters',
        lead: 'One of them closes for lunch. And one server is slow today, not dead.',
        facts: [
          decide(
            'book',
            'Where is the list of sold seats?',
            [
              ['db', 'In one book that both use'],
              ['own', 'Each counter has a book'],
            ],
            'db',
            'Counter 1 goes to lunch, with its book.',
            {
              own: fail(0, 'From twelve to one, nobody knows what counter 1 sold.', 'What a counter keeps for itself is gone when it goes.', upset('ravi', 'Is seat 4 free?')), // prettier-ignore
            },
          ),
          decide(
            'slow',
            'Server 1 answers, but only after 20 seconds. The health check …',
            [
              ['limit', 'has a time limit: no answer in 2 seconds counts as dead'],
              ['any', 'is happy with any answer'],
            ],
            'limit',
            'Is slow better than dead, for the one who waits?',
            {
              any: fail(1, 'Every second customer waits 20 seconds.', 'A slow server is worse than a dead one, since nobody takes it out.', upset('asha', 'Hello?', trip('lb', 's1'))), // prettier-ignore
            },
          ),
        ],
        waves: [
          { name: 'Lunch', play: glad('ravi', 'Seat 4, please', trip('lb', 's2', 'db')) },
          { name: 'A slow server', play: glad('asha', 'Quick', trip('lb', 's2', 'db')) },
        ],
        passed: 'Share the book, and treat “too slow” like “dead”.',
        say: SAY,
      },
      () => ({ servers: 2 }),
    ),
  },
  servers,
  12,
);

export const moreServers: Level = {
  id: '4.3',
  title: 'More servers',
  place: 'net',
  minutes: 30,
  fresh: 'A load balancer, and coins',
  steps: [
    {
      type: 'read',
      title: 'The only server died at noon',
      text: [
        'From today, parts cost **coins** for each day. A server is 3, a database 4. The client says how much they can pay. The numbers are ours, and simple on purpose.',
        'A **load balancer** stands in front of several servers and shares out the taps. Every few seconds it asks each one: “Are you there?” That is the **health check**. It comes free with the second server.',
      ],
      setup: upset('ravi', 'Closed?', dies()),
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Three questions',
      lead: 'Which answers change your map?',
      pick: 3,
      own: { lead: 'First write one of your own.', compare: 'Would another answer change the map? Good.' },
      questions: [
        { ask: 'May the shop stop for a few minutes?', answer: 'Never again.', useful: true },
        { ask: 'How much may it cost?', answer: '12 coins a day.', useful: true },
        { ask: 'Which brand are the servers?', answer: 'No idea.', useful: false },
        {
          ask: 'May a basket get lost?',
          answer: 'No. A full basket is half a sale.',
          useful: true,
        },
        { ask: 'Do you like blue?', answer: 'Yes.', useful: false },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      move: 'Break',
      title: 'What gives way first?',
      lead: 'A server can do 5,000 taps a second, the database 500. You have two servers and one database. Now 20,000 taps come each second.',
      options: [
        {
          label: 'The servers',
          says: 'They can do 10,000 together, so they would give way too. But somebody else falls much earlier.',
        },
        {
          label: 'The database',
          right: true,
          says: 'At 500 already. A chain breaks at its weakest part. More servers don’t help here, and that is the most common mistake in interviews.',
          play: flood('xdb', 'db', 'lb', 's1', 'db'),
        },
        { label: 'The load balancer', says: 'It only passes taps on. It can do far more than the others.' },
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: '“And if the load balancer dies?”',
      lead: 'A good interviewer asks this at once. What do you answer?',
      good: 'Then nobody reaches the shop, so in a real system it has a spare that takes over. Cloud companies sell it that way. I say it before they ask, since every part that exists only once can stop everything.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'A form with four pages',
      lead: 'A school enrols pupils online. The form has four pages. Two servers, one load balancer.',
      facts: [
        decide(
          'half',
          'After page 2: where are the first two pages?',
          [
            ['server', 'In the server that got them'],
            ['db', 'In the database, as “not finished”'],
          ],
          'db',
          'Page 3 may land on the other server.',
          {
            server: fail(0, 'Page 3 says: “Please start again.”', 'It landed on the other server, which knows nothing.', upset('asha', 'Again?!', inTurn(trip('lb', 's1'), trip('lb', 's2')))), // prettier-ignore
          },
          tiny(
            'You tell your problem on the phone. You are passed on.',
            ['They wrote it down for all', 'You go on.'],
            ['Only the first one knows it', '“So, what is your problem?”'],
          ),
        ),
        decide(
          'how',
          'Which server gets the next tap?',
          [
            ['turn', 'They take turns'],
            ['first', 'Server 1, until it is full'],
          ],
          'turn',
          'What if server 1 dies?',
          {
            first: fail(1, 'Server 1 fell, and server 2 had never worked before. It fell too.', 'Share the work from the start. Then you also know that both really run.', upset('ravi', 'Both?', dies())), // prettier-ignore
          },
          tiny(
            'Two waiters.',
            ['By turns', 'Both know the work.'],
            ['One runs, one sleeps', 'Then the one gets ill.'],
          ),
        ),
      ],
      waves: [
        { name: 'Page 3', play: glad('asha', 'Page 3 of 4', trip('lb', 's2', 'db')) },
        { name: 'Server 1 stops', play: glad('ravi', 'It goes on', dies()) },
      ],
      passed: 'Half a form is a fact too. It lives where all servers can read it.',
      say: SAY,
    },
    () => ({ servers: 2 }),
  ),
};
