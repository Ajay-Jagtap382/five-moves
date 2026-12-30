import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, flood, inTurn, onMap, scene, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'What do people ask most? “My orders.”' },
  { move: 'Follow', claim: 'The number of the user tells the server which part to open.' },
  { move: 'Break', claim: 'By city, Mumbai is far too big. By day, today’s part gets all the writes.' },
  { move: 'Place', claim: 'By user, the load is spread.' },
  {
    move: 'Explain',
    claim: 'By user,',
    reason:
      'because most questions are about one user. The cost is that questions about everybody must ask every part, so I answer those from a report store.',
  },
];
const PARTS = { copies: 2, names: { tdb: 'Part 1', tc1: 'Part 2', tc2: 'Part 3' } } as const;

const design = onMap(
  {
    title: 'Three databases, each with a part',
    lead: '60 orders to share out: 40 come from Mumbai, 12 from Delhi, 8 from Pune. No part may hold more than 25.',
    facts: [
      decide(
        'by',
        'What decides where an order lives?',
        [
          ['city', 'The city of the buyer'],
          ['day', 'The day of the order'],
          ['user', 'The number of the user'],
          ['order', 'The number of the order, plus a list of orders for each user'],
        ],
        'user',
        'Which city has the most people? Which day gets all the new orders?',
        {
          city: fail(0, 'Mumbai’s part holds 40, and is on its knees. The others sleep.', 'A part that gets much more than the others is called a **hot spot**.', upset('ravi', 'Mumbai is down', flood('xdb', 'db', 's1', 'db'))), // prettier-ignore
          day: fail(0, 'All of today’s orders go to one part.', 'Yesterday’s part has nothing to do. You have three databases, and one of them does all the work.', upset('ravi', 'So slow!', flood('xdb', 'db', 's1', 'db'))), // prettier-ignore
        },
        tiny(
          'Three boxes for 60 letters. How do you share them out evenly?',
          ['By the last digit of the house number', 'About the same in each.'],
          ['By city', 'Everybody lives in Mumbai.'],
        ),
        ['order'],
      ),
      decide(
        'all',
        'The boss asks each morning: “How many orders yesterday, all together?”',
        [
          ['ask', 'Ask all parts, live, whenever somebody wants it'],
          ['report', 'A store for reports, filled a little later'],
        ],
        'report',
        'How many parts must answer? And if there are three hundred?',
        {
          ask: fail(2, 'Each click on the report stops all three parts for a second.', 'A question to everybody is only as fast as the slowest part. The boss can live with numbers from last night.', upset('asha', 'My page hangs', crowd('s1', 'c1'))), // prettier-ignore
        },
        tiny(
          'How many books has the whole school? There are 30 classrooms.',
          ['Each room writes its number on one list each evening', 'One look.'],
          ['Walk through 30 rooms each time', 'See you tomorrow.'],
        ),
      ),
    ],
    waves: [
      { name: 'A busy evening', play: inTurn(crowd('s1', 'c1'), glad('ravi', 'All three are fine')) },
      { name: '“My orders”', play: glad('asha', 'One look, all there', trip('s1', 'c2')) },
      { name: 'The boss wants his report', play: glad('ravi', '60 orders. Thanks') },
    ],
    passed: 'About 20 on each part, and “my orders” asks only one of them.',
    others: [
      {
        name: 'Also right: by order number, with a list for each user',
        text: 'Then “my orders” takes two looks: first the list, then the orders. It is useful when single users are very big, like a shop that orders a million times.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Chat messages',
        lead: 'Asha opens a chat with 200 messages, from her and from Ravi.',
        facts: [
          decide(
            'by',
            'What decides where a message lives?',
            [
              ['sender', 'Who sent it'],
              ['chat', 'Which chat it belongs to'],
            ],
            'chat',
            'What does the app read when she opens the chat?',
            {
              sender: fail(0, 'Half of the chat is on part 1, the other half on part 3.', 'She reads a chat as a whole. Nobody ever reads “all messages that Ravi ever sent”.', upset('asha', 'It loads and loads', inTurn(trip('s1', 'c1'), trip('s1', 'c2')))), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'She opens the chat', play: glad('asha', 'Quick', trip('s1', 'c1')) }],
        passed:
          'Keep together what is read together. That sentence chooses the key in almost every question.',
        say: SAY,
      },
      () => PARTS,
    ),
  },
  () => PARTS,
);

export const splitting: Level = {
  id: '5.2',
  title: 'Splitting the data',
  place: 'net2',
  minutes: 30,
  fresh: 'Sharding, and the hot spot',
  steps: [
    {
      type: 'read',
      title: 'The orders no longer fit',
      text: [
        'Last level ended with too many writes. Copies don’t help, since each must repeat them all.',
        'So each database gets only a **part** of the data. That is **sharding**, and each part is a **shard**. One thing decides everything: by what do you split? That is the **key**.',
      ],
      setup: scene(PARTS),
      next: 'What is asked most?',
    },
    {
      type: 'pick',
      move: 'Ask',
      title: 'Which question do you ask the client first?',
      options: [
        {
          label: '“What do people look up most?”',
          right: true,
          says: '“Their own orders”, says the client. Nine of ten questions are about one user. Now you can choose a key.',
        },
        {
          label: '“How many shards do you want?”',
          says: 'The client doesn’t know what a shard is. That is your work.',
        },
        {
          label: '“Which city is the biggest?”',
          says: 'Useful later, when you test a key. First you must know what is asked.',
        },
      ],
    },
    {
      type: 'sum',
      move: 'Ask',
      title: 'How many parts?',
      lead: '2,000 writes a second come. One database can do 500, and you want to use only half of that, so there is room for a bad day.',
      sums: [
        {
          ask: 'How many databases do you need?',
          unit: 'databases',
          answer: 8,
          near: 0.01,
          low: 'Half of 500 is 250. How often does it fit into 2,000?',
          high: 'Half of 500 is 250. How often does it fit into 2,000?',
          means: 'Eight. Here we draw three, because a map with eight is hard to read.',
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      move: 'Break',
      title: 'They push: “One user has a million orders”',
      lead: 'A shop that orders for its own shops. Its part is full.',
      options: [
        {
          label: 'That user gets a part of its own, or is split further by month',
          right: true,
          says: 'Right. One rule for almost all, and an exception for a giant. Say that you would look for giants from the start.',
        },
        { label: 'Split all users by month then', says: 'Now “my orders” asks many parts, for everybody. You made it worse for a million people because of one.' }, // prettier-ignore
        { label: 'Tell them to order less', says: 'Your best customer?' },
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: '“Now an order touches two parts”',
      lead: 'Stock is on part 1, the order on part 3. A transaction from 4.9 works inside one database only. What do you say?',
      good: 'I choose the key so that this is rare. When it happens, I go in small steps, and each is saved: take the stock, then save the order. If the second step fails, a step takes the first one back. That is called a saga. For a while it is half done, so the page says “we are working on it”.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'Which shelf for which patient?',
      lead: 'A hospital has 9,000 paper files and three rooms. A nurse comes with a name and a patient number.',
      facts: [
        decide(
          'by',
          'By what do you share out the files?',
          [
            ['last', 'By the last digit of the patient number'],
            ['letter', 'By the first letter of the name'],
            ['ward', 'By the ward where the patient lies now'],
          ],
          'last',
          'Is every letter equally common? Does a patient always stay in one ward?',
          {
            letter: fail(0, 'The room for S to Z is full, the first is half empty.', 'Many names begin with S. Letters are not evenly spread. Last digits are.', upset('ravi', 'It won’t fit')), // prettier-ignore
            ward: fail(1, 'She moved to another ward yesterday. The file is in the old room.', 'A key must never change. If it does, the thing must move house.', upset('asha', 'Where is it?', trip('s1', 'c1'))), // prettier-ignore
          },
          tiny(
            'Which of these never changes?',
            ['Your birth number', 'A good key.'],
            ['Your address', 'You move, and nobody finds you.'],
          ),
        ),
        decide(
          'count',
          'Each month: “How many patients over 60?”',
          [
            ['walk', 'Walk through all three rooms'],
            ['list', 'A list that is kept on the side'],
          ],
          'list',
          'It’s a question about everybody.',
          {
            walk: fail(2, 'Three nurses counted for a day.', 'A question about all must ask all parts. Prepare the answer before.', upset('ravi', '…4,812, 4,813')), // prettier-ignore
          },
          tiny(
            'How many guests came to the wedding?',
            ['Make a mark for each at the door', 'Done when the last one is in.'],
            ['Count them while they dance', 'Stand still!'],
          ),
        ),
      ],
      waves: [
        { name: 'All rooms fill up', play: glad('ravi', 'Evenly') },
        { name: 'A patient moves', play: glad('asha', 'Found it', trip('s1', 'c2')) },
        { name: 'The question of the month', play: glad('ravi', 'One look') },
      ],
      passed: 'A good key is asked for, evenly spread, and never changes. Three tests, for any key.',
      say: SAY,
    },
    () => ({ copies: 2, names: { ts1: 'Nurse', tdb: 'Room 1', tc1: 'Room 2', tc2: 'Room 3' } }),
  ),
};
