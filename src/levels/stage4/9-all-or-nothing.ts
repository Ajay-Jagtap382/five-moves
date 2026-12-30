import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { dies, onMap, phones, inTurn, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Follow', claim: 'Buying changes two things: the stock and the orders.' },
  { move: 'Break', claim: 'A crash between them loses a shoe.' },
  { move: 'Place', claim: 'Both go in one transaction,', reason: 'so either both happen or neither does.' },
  {
    move: 'Explain',
    claim: 'One transaction,',
    reason:
      'because half an order is worse than none. The cost is that others who want the same row wait a moment.',
  },
];

const design = onMap(
  {
    title: 'Put a fence around it',
    lead: 'Three things happen: stock down, order saved, money taken by the bank. The power may fail between any two.',
    setup: phones('1 left'),
    facts: [
      decide(
        'fence',
        'What is inside the fence?',
        [
          ['none', 'Nothing, one step after the other'],
          ['two', 'Stock and order'],
          ['three', 'Stock, order and the bank'],
        ],
        'two',
        'Which of these three can you take back yourself?',
        {
          none: fail(0, 'The last shoe is gone, and nobody bought it.', 'The power failed between the two lines. The stock went down, and the order was never saved.', upset('ravi', 'Sold out? To whom?', inTurn(dies('xdb', 'db'), phones('0 left')))), // prettier-ignore
          three: fail(1, 'The bank took the money, and there is no order.', 'You rolled back your own tables. But the bank is another company, and it doesn’t hear your rollback.', upset('asha', 'My money is gone!', dies('xdb', 'db'))), // prettier-ignore
        },
        tiny(
          'You write in pencil, and you post a letter. Which one can you undo?',
          ['The pencil', 'So the letter stays outside.'],
          ['Both', 'The letter is on its way.'],
        ),
      ),
      decide(
        'pay',
        'And the money?',
        [
          ['wait', 'Save the order as “waiting”, then ask the bank, then mark it as paid'],
          ['first', 'Take the money first, then save the order'],
        ],
        'wait',
        'The power fails right after the bank. What do you know about her?',
        {
          first: fail(1, 'She paid, and you have never heard of her.', 'After the power came back, there was no trace of her. Write down what you plan to do before you do it.', upset('asha', 'I have the receipt!', dies('xdb', 'db'))), // prettier-ignore
        },
        tiny(
          'You lend a friend money.',
          ['Write it down, then give it', 'You will find it in your notes.'],
          ['Give it, write later', 'Later?'],
        ),
      ),
      decide(
        'last',
        'Two want the last shoe. How do you lower the stock?',
        [
          ['read', 'Read it: 1. Then write: 0'],
          ['if', 'Lower it by one, only if it is above zero'],
        ],
        'if',
        'It is seat 14 again, in a table.',
        {
          read: fail(2, 'Two orders, one shoe.', 'Both read 1, and both wrote 0. Looking and writing must be one step.', upset('ravi', 'I bought it too!')), // prettier-ignore
        },
        tiny(
          'One sweet, two hands.',
          ['Take it, if it’s there', 'One of them gets it.'],
          ['Look first, then take', 'Two hands in the bowl.'],
        ),
      ),
    ],
    waves: [
      { name: 'The power fails in the middle', play: inTurn(dies('xdb', 'db'), glad('ravi', '1 left. As before')) }, // prettier-ignore
      { name: 'It fails just after the bank', play: glad('asha', 'They found my order') },
      { name: 'Two want the last one', play: glad('ravi', 'Sold out. Fair', phones('0 left')) },
    ],
    passed:
      'What you can take back is inside the fence. What you can’t is written down first, and done after.',
    others: [
      {
        name: 'Also right: save first, and a job repairs the rest',
        text: 'Each order starts as “waiting”. A job looks every few minutes for those that never finished, and puts the stock back. Large shops work like this.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Two doctors on duty',
        lead: 'The rule: at least one must stay. Asha and Ravi both press “go home” in the same second.',
        facts: [
          decide(
            'duty',
            'How do you keep the rule?',
            [
              ['each', 'Each looks: “two are here”, and then goes'],
              ['count', 'One row with the number: lower it, only if it is above 1'],
            ],
            'count',
            'Each of them was right alone. And together?',
            {
              each: fail(0, 'Nobody is there.', 'Both saw two, and both left. They changed different rows, so the database saw no clash. This famous trap is called **write skew**.', upset('ravi', 'I thought you stay!')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'Both press at once', play: glad('asha', 'You go. I stay') }],
        passed: 'Put what must hold into one row, then they do meet.',
        say: SAY,
      },
      () => ({}),
    ),
  },
  () => ({}),
);

export const allOrNothing: Level = {
  id: '4.9',
  title: 'All or nothing',
  place: 'net',
  minutes: 30,
  fresh: 'A transaction: a fence around steps',
  steps: [
    {
      type: 'read',
      title: 'The power fails between two lines',
      text: [
        'Asha buys the last shoe. Your code lowers the stock. Then the lights go out. When they come back, the stock is 0, and there is no order.',
        'Nobody did anything wrong. The two lines belong together, and nobody said so.',
      ],
      code: 'stock = stock - 1;\n                 // here\nsave(order);',
      setup: upset('asha', 'Did I buy it?', inTurn(dies('xdb', 'db'), phones('0 left'))),
    },
    {
      type: 'read',
      title: 'Say it to the database',
      text: [
        'A **transaction** is a fence around several steps. **BEGIN** opens it, **COMMIT** closes it: now all of it is true. If anything goes wrong in between, **ROLLBACK**, and none of it has ever happened.',
      ],
      code: 'BEGIN;\n  -- lower the stock\n  -- save the order\nCOMMIT;',
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'write',
      title: 'The most useful line of SQL',
      lead: 'Lower the stock of product 42 by one, but only if there is something left. The start is there. Write the end: `WHERE` …',
      before: 'UPDATE products SET stock = stock - 1',
      after: '',
      indent: '',
      accept: [/^WHERE id=42 AND stock>0;$/i, /^WHERE stock>0 AND id=42;$/i, /^WHERE id=42 AND stock>=1;$/i],
      slips: [
        { test: /^WHERE id=42;?$/i, says: 'With zero left, it goes to −1. Add the condition: `AND stock` …' },
        { test: /^WHERE stock>0;?$/i, says: 'Then all products go down by one! Which one do you mean?' },
        { test: /&&/, says: 'SQL writes the word: `AND`.' },
        { test: /==/, says: 'In SQL one `=` compares.' },
        { test: /stock>=0/i, says: 'With 0 left that is still true. It must be above zero.' },
        { test: /[01]$/, says: 'Nearly. The line ends with a `;`.' },
      ],
      hint: 'Two conditions: it is number 42, and its stock is above 0.',
      answer: 'WHERE id = 42 AND stock > 0;',
      means:
        'Looking and writing in one step. The database tells you how many rows changed: 1 means she got it, 0 means sold out.',
      play: glad('ravi', 'Sold out. Honest', phones('0 left')),
    },
    {
      type: 'explain',
      move: 'Explain',
      title: '“And the payment?”',
      lead: 'They always ask this. Why is it not inside the transaction, and what do you do?',
      good: 'The bank is another company, so I can’t roll it back. In one transaction I lower the stock and save the order as “waiting”. Then I ask the bank, and mark the order as paid. If the payment fails or never comes, I cancel the order and put the stock back, again in one transaction.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'A thing moves from shelf A to shelf B',
      lead: 'A storehouse. And the client also wants to keep every page view: a hundred million small lines, never linked to anything.',
      facts: [
        decide(
          'move',
          'Take it off A, put it on B. Shelf B is full.',
          [
            ['both', 'One transaction: check the room, take, put'],
            ['take', 'Take it off A, then see'],
          ],
          'both',
          'Where is the thing, when B says no?',
          {
            take: fail(0, 'It is on no shelf at all.', 'It left A, and B said no. All or nothing.', upset('ravi', 'It was here!')), // prettier-ignore
          },
          tiny(
            'You carry soup to the next table.',
            ['First look if there is room', 'Then lift it.'],
            ['Lift it first', 'And now you stand there.'],
          ),
        ),
        decide(
          'views',
          'Where do the page views go?',
          [
            ['nosql', 'A simple store without linked tables'],
            ['same', 'In the same tables as orders'],
          ],
          'nosql',
          'Do they need links or transactions?',
          {
            same: fail(1, 'Orders are slow, since a hundred million lines lie next to them.', 'Tables with links and transactions are **SQL**. Stores without linked tables are called **NoSQL**. Many simple lines, read in one way, may go there.', upset('asha', 'My order is slow')), // prettier-ignore
          },
          tiny(
            'Your passport, and a thousand bus tickets.',
            ['The passport in the safe, tickets in a box', 'Each as it needs.'],
            ['All in the safe', 'It won’t close.'],
          ),
        ),
      ],
      waves: [
        { name: 'Shelf B is full', play: glad('ravi', 'Still on A') },
        { name: 'A hundred million views', play: glad('asha', 'Quick', trip('s1', 'db')) },
      ],
      passed: 'All or nothing for what is linked, and a simple box for what is only many.',
      say: SAY,
    },
    () => ({}),
  ),
};
