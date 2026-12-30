import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { build, dies, onMap, phones, inTurn, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Must every phone show the same price? Yes.' },
  { move: 'Follow', claim: 'The phone asks, the server looks it up, the answer comes back.' },
  {
    move: 'Place',
    claim: 'The price lives in the database,',
    reason: 'because there is one price for each product.',
  },
  { move: 'Break', claim: 'The server restarts, and nothing is lost,', reason: 'because it kept nothing.' },
  {
    move: 'Explain',
    claim: 'A database,',
    reason:
      'because the price must be one truth and survive a restart. The cost is one more trip for each tap.',
  },
];

const design = onMap(
  {
    title: 'Where does the price live?',
    lead: 'It is the question from level 1.1, only the classes are machines now.',
    setup: phones('₹500'),
    facts: [
      decide(
        'price',
        'The price of the shoe is kept …',
        [
          ['phone', 'on each phone, inside the app'],
          ['server', 'in the memory of the server'],
          ['db', 'in a database, on its disk'],
        ],
        'db',
        'Switch the server off and on. Is the price still there?',
        {
          phone: fail(0, 'Two phones, two prices.', 'Each phone has its own copy. Nobody can change them all.', upset('ravi', 'Hers is cheaper!', phones('₹400', '₹500'))), // prettier-ignore
          server: fail(1, 'The server was switched on again, and the price is gone.', 'Memory is empty after a restart. A disk is not.', upset('asha', '₹0?', inTurn(dies(), phones('₹0')))), // prettier-ignore
        },
        tiny(
          'You learn a phone number. Then you sleep.',
          ['It is in your notebook', 'Still there in the morning.'],
          ['It was in your head', 'Gone.'],
        ),
      ),
      decide(
        'ask',
        'What does the server do for each tap?',
        [
          ['fresh', 'It asks the database'],
          ['once', 'It asked once in the morning, and remembers'],
        ],
        'fresh',
        'The price changes at noon. Who tells the server?',
        {
          once: fail(2, 'The shoe costs ₹400 since noon, and the phones say ₹500.', 'The server has an old copy, and nobody told it.', upset('asha', 'I saw ₹400 in the window', phones('₹500'))), // prettier-ignore
        },
        tiny(
          'The bus times change today.',
          ['Look at the board again', 'Right.'],
          ['You looked in the morning', 'You wait for a bus that has left.'],
        ),
      ),
    ],
    waves: [
      { name: 'Two phones look at one shoe', play: inTurn(trip('s1', 'db'), glad('ravi', 'Same price')) },
      { name: 'The server restarts', play: inTurn(dies(), build({}), glad('asha', 'Still ₹500')) },
      { name: 'The price changes at noon', play: inTurn(phones('₹400'), glad('asha', '₹400. I take it')) },
    ],
    passed: 'One truth, on a disk, and the server keeps nothing of its own.',
    others: [
      {
        name: 'Also right: the server remembers it for one minute',
        text: 'Then the price may be a minute old. If the client says that is fine, it saves many trips. You will use that on sale day, 4.8.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'The points of a quiz, on many screens',
        lead: 'A game show. The score may be a few seconds late, but it must never get lost.',
        setup: phones('12'),
        facts: [
          decide(
            'truth',
            'Where is the real score?',
            [
              ['db', 'In the database'],
              ['server', 'In the server’s memory only'],
            ],
            'db',
            'It must never get lost.',
            {
              server: fail(0, 'The server restarted in round four. All start at zero.', 'What must not get lost belongs on a disk.', upset('ravi', 'We had 12!', inTurn(dies(), phones('0')))), // prettier-ignore
            },
          ),
          decide(
            'late',
            'May the server remember it for three seconds?',
            [
              ['yes', 'Yes, the client said a few seconds are fine'],
              ['no', 'No, never'],
            ],
            'yes',
            'What did the client allow?',
            {
              no: fail(1, 'A million screens ask the database, all the time.', 'You were stricter than the client. That costs machines.', upset('asha', 'It stands still')), // prettier-ignore
            },
          ),
        ],
        waves: [
          { name: 'A restart in round four', play: glad('ravi', 'Still 12') },
          { name: 'A million screens', play: glad('asha', 'It follows') },
        ],
        passed: 'The truth is in the database. A copy may be a little old, if the client says so.',
        say: SAY,
      },
      (p) => ({ db: p.truth === 'server' ? 'none' : 'small' }),
    ),
  },
  (p) => ({ db: p.price === 'phone' || p.price === 'server' ? 'none' : 'small' }),
  9,
);

export const oneTap: Level = {
  id: '4.1',
  title: 'One tap',
  place: 'net',
  minutes: 20,
  fresh: 'A server and a database',
  steps: [
    {
      type: 'read',
      title: 'Now you design with machines',
      text: [
        'Until now, your classes lived in one program. A **high-level design** asks which machines there are, and who keeps what. The five moves stay the same.',
        'A **server** is a computer that answers phones. A **database** is a program that keeps facts on a disk, so that they survive.',
      ],
      setup: trip('s1', 'db'),
      next: 'Follow one tap',
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Asha taps on a shoe',
          question: 'Where does the tap go first?',
          options: [
            { label: 'to the server', right: true },
            {
              label: 'to the database',
              says: 'Phones never talk to it directly. Anybody could change the prices then.',
            },
            {
              label: 'nowhere, the phone knows it',
              says: 'Then who tells a million phones about a new price?',
            },
          ],
          note: false,
          play: trip('s1'),
        },
        {
          title: 'The server got the question',
          question: 'What does it do?',
          options: [
            { label: 'it asks the database, and gives the answer to the phone', right: true },
            { label: 'it sends the phone to the database', says: 'The phone may not go there.' },
            { label: 'it guesses', says: 'Please not.' },
          ],
          note: false,
          play: trip('s1', 'db'),
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      title: 'A favourite question of interviewers',
      lead: '“What happens when you type an address and press enter?” You know the end of it: server, database, answer. What comes before that?',
      options: [
        {
          label: 'The name becomes an address, then a locked connection opens',
          right: true,
          says: 'Yes. **DNS** is the phone book: shop.com becomes a number. Then the phone opens a connection, and HTTPS locks it, so nobody can read along. Then the request goes out.',
        },
        {
          label: 'The database starts',
          says: 'It runs all the time. Think of the phone: it has only a name, shop.com.',
        },
        { label: 'The page is downloaded from Google', says: 'Google only helps you to find the name.' },
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'A library shows which books are in',
      lead: 'Twenty screens in the building, one desk where books come back.',
      setup: phones('in'),
      facts: [
        decide(
          'where',
          '“This book is out”: who keeps that?',
          [
            ['db', 'One database for all screens'],
            ['screen', 'Each screen keeps a list'],
          ],
          'db',
          'One book, how many answers?',
          {
            screen: fail(0, 'Screen 3 says in, screen 7 says out.', 'Twenty lists of one thing.', upset('ravi', 'And now?', phones('in', 'out'))), // prettier-ignore
          },
          tiny(
            'Twenty people want to know the time.',
            ['One big clock', 'One answer.'],
            ['Twenty watches', 'Twenty answers.'],
          ),
        ),
        decide(
          'talk',
          'May a screen write into the database itself?',
          [
            ['server', 'No, it asks the server'],
            ['direct', 'Yes, it is faster'],
          ],
          'server',
          'Anybody can walk up to a screen.',
          {
            direct: fail(1, 'A boy marked all books as his.', 'The server is the one place where rules are checked.', upset('asha', 'All of them?')), // prettier-ignore
          },
          tiny(
            'Guests want a glass from the kitchen.',
            ['They ask the waiter', 'He knows who may have what.'],
            ['They walk in', 'Soon there are no glasses.'],
          ),
        ),
      ],
      waves: [
        { name: 'A book goes out', play: glad('ravi', 'Out, on every screen', phones('out')) },
        { name: 'A clever boy', play: glad('asha', 'The server said no') },
      ],
      passed: 'One truth, and one door to it.',
      say: SAY,
    },
    () => ({}),
  ),
};
