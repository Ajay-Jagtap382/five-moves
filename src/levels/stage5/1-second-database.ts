import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, dies, flood, inTurn, onMap, phones, scene, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How old may a read be? A second, except for her own changes.' },
  { move: 'Follow', claim: 'She saves to the main database. The copies get it a moment later.' },
  { move: 'Place', claim: 'Writes go to the main one, most reads to two copies.' },
  {
    move: 'Break',
    claim: 'The main one dies. A copy takes over,',
    reason: 'and the last second of saves may be lost, because it had not been copied yet.',
  },
  {
    move: 'Explain',
    claim: 'Copies,',
    reason:
      'because most taps only read. The cost is that they run late, so she reads her own changes from the main one. They don’t help with too many writes.',
  },
];
const copies = (p: Record<string, string>) => ({ none: 0, one: 1, two: 2 })[p.copies ?? 'none'] as 0 | 1 | 2;

const design = onMap(
  {
    title: 'More readers than one database can take',
    lead: '1,000 reads and 100 writes a second. A database does 500 of either. They can pay 18 coins.',
    setup: phones('Pune'),
    facts: [
      decide(
        'copies',
        'How many copies of the database?',
        [
          ['none', 'None'],
          ['one', 'One: 4 coins'],
          ['two', 'Two: 8 coins'],
        ],
        'two',
        'Each copy must repeat all 100 writes. So it has 400 left for reads.',
        {
          none: fail(0, 'It gave up at once.', '1,100 things to do each second, and it can do 500.', upset('ravi', 'Nothing loads!', flood('xdb', 'db', 's1', 'db'))), // prettier-ignore
          one: fail(0, 'Every fifth reader got nothing.', 'Two databases do 1,000 things a second. Both must do the 100 writes, so 800 reads are left. You need 1,000.', upset('ravi', 'Nothing loads!', flood('xdb', 'db', 's1', 'db'))), // prettier-ignore
        },
        tiny(
          'Three cooks. Each must read every new recipe before cooking.',
          ['The more recipes come, the less they cook', 'Copies help with cooking, not with recipes.'],
          ['Three cooks always cook three times as much', 'And who reads the recipes?'],
        ),
      ),
      decide(
        'own',
        'Asha changes her address, and looks at it again. Where is it read?',
        [
          ['any', 'From any copy, like all other reads'],
          ['main', 'From the main database, for a short while after her change'],
        ],
        'main',
        'Which database did she write to, and which one did she read?',
        {
          any: fail(1, 'She saved “Goa”, and still sees “Pune”.', 'The copy runs one second behind. She thinks it didn’t work, and types it all again.', upset('asha', 'I just changed it!', inTurn(trip('s1', 'db'), trip('s1', 'c1')))), // prettier-ignore
        },
        tiny(
          'You write a note on the board in room 1. A friend copies it to room 2 later. You want to see your note.',
          ['Look in room 1', 'There it is.'],
          ['Look in room 2', 'Not there yet.'],
        ),
      ),
      decide(
        'takes',
        'The main one dies. What now?',
        [
          ['wait', 'We wait until it is repaired'],
          ['copy', 'A copy becomes the new main one'],
        ],
        'copy',
        'There are others that know almost everything it knew.',
        {
          wait: fail(2, 'For forty minutes nobody could buy.', 'Two copies stood there with all the orders, and nobody asked them.', upset('ravi', 'Closed?', dies('xdb', 'db'))), // prettier-ignore
        },
        tiny(
          'The teacher is ill. One pupil has all her notes.',
          ['The pupil goes on with the class', 'Only the last sentence is missing.'],
          ['Everybody goes home', 'With the notes in a bag.'],
        ),
      ),
    ],
    waves: [
      { name: '1,000 readers a second', play: inTurn(crowd('s1', 'c1'), glad('ravi', 'It loads')) },
      { name: 'Asha looks at her own change', play: glad('asha', 'Goa. Right', phones('Goa', 'Shoe')) },
      { name: 'The main database dies', play: inTurn(dies('xdb', 'db'), trip('s1', 'c1'), glad('asha', 'It still works')) }, // prettier-ignore
    ],
    passed:
      'Three databases have 1,200 reads to give. One rule for her own changes, and one of them can die.',
    others: [
      {
        name: 'Also right: “saved” only when a copy has it too',
        text: 'Then the last second can’t get lost, and each save takes longer. If you wait for both copies, one dead copy stops all saves. She still reads her own change from the main one: safe is not the same as seen.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'The same, for a bank',
        lead: '“If you told a customer that the money has arrived, it has arrived. Always.”',
        facts: [
          decide(
            'when',
            'When do you say “saved”?',
            [
              ['main', 'When the main one has it'],
              ['copy', 'When a copy has it, too'],
            ],
            'copy',
            'The main one dies a moment after “saved”. Who knows about the money?',
            {
              main: fail(0, 'The phone said “saved”. The bank has never heard of it.', 'The main one died before the copy got it. For a shop that may be fine. Not here.', upset('asha', 'Where is my money?!', dies('xdb', 'db'))), // prettier-ignore
            },
          ),
        ],
        waves: [
          {
            name: 'The main one dies just after “saved”',
            play: glad('asha', 'All there', dies('xdb', 'db')),
          },
        ],
        passed: 'Each save is a little slower, and none is ever lost. The client’s sentence decided it.',
        say: SAY,
      },
      () => ({ copies: 1 }),
    ),
  },
  (p) => ({ copies: copies(p) }),
  18,
);

export const secondDatabase: Level = {
  id: '5.1',
  title: 'A second database',
  place: 'net2',
  minutes: 30,
  fresh: 'Copies of the database, and why they run late',
  steps: [
    {
      type: 'read',
      title: '“I changed my address, and it’s still the old one”',
      text: [
        'The shop got a copy of its database, because so many people read. Since then, strange letters arrive.',
        'A copy is called a **replica**. The main database takes all writes and passes them on. That takes a moment: a hundredth of a second, or sometimes a few seconds. That is the **delay**.',
      ],
      setup: scene({ copies: 1 }, upset('asha', 'It didn’t save!', phones('Pune', 'Shoe'))),
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Three questions',
      lead: 'Which answers change where you read and write?',
      pick: 3,
      own: { lead: 'First write one of your own.', compare: 'Would another answer change the map? Good.' },
      questions: [
        { ask: 'How many reads, and how many writes?', answer: '1,000 reads and 100 writes a second.', useful: true }, // prettier-ignore
        { ask: 'May a page be one second old?', answer: 'Yes. But not what I have just changed myself.', useful: true }, // prettier-ignore
        { ask: 'Which language is the server written in?', answer: 'Java. Does it matter?', useful: false },
        { ask: 'May the last second of orders be lost in a crash?', answer: 'If it happens once a year, yes.', useful: true }, // prettier-ignore
        { ask: 'Is the building nice?', answer: 'Very.', useful: false },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      move: 'Break',
      title: 'Ten times more writes come',
      lead: '1,000 writes a second now. You have one main database and two copies, each good for 500 things a second. What helps?',
      options: [
        {
          label: 'Ten more copies',
          says: 'Each of them must do all 1,000 writes too. They all drown together. Copies help with reading only.',
          play: scene({ copies: 2 }, flood('xdb', 'db', 's1', 'db')),
        },
        {
          label: 'Something else: the writes must be shared out',
          right: true,
          says: 'Yes. Each database must keep only a part of the data. That is the next level.',
        },
        { label: 'A cache', says: 'It holds answers for readers. A write must still be written.' },
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: '“Who decides that the main one is dead?”',
      lead: 'A senior question. Imagine that a copy only lost its cable, and thinks that everybody else is dead. What could go wrong, and what would you do?',
      good: 'If one copy decides alone, there may be two main ones, and both take orders. So a small group votes, and more than half must agree. The old main one is locked out before the new one takes writes. I wouldn’t build that myself, since databases bring it along.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'One notice, five boards',
      lead: 'A teacher writes a notice at the office. A helper copies it to five boards in the school.',
      facts: [
        decide(
          'check',
          'The teacher wants to check the notice she has just written. Where?',
          [
            ['office', 'At the office'],
            ['near', 'At the nearest board'],
          ],
          'office',
          'The helper is still walking.',
          {
            near: fail(0, 'It isn’t there, so she wrote it again. Now it hangs twice.', 'The helper had not arrived yet. Read your own change where you wrote it.', upset('asha', 'Did I forget it?')), // prettier-ignore
          },
          tiny(
            'You drop a letter in the box. Is it on its way?',
            ['Look where you dropped it', 'Yes.'],
            ['Ask your friend if it arrived', 'It can’t have.'],
          ),
        ),
        decide(
          'more',
          'Now there are fifty notices an hour, and the helper can’t keep up. More boards?',
          [
            ['no', 'No. Each board is one more place to copy to'],
            ['yes', 'Yes, ten more'],
          ],
          'no',
          'What does the helper do with ten more boards?',
          {
            yes: fail(1, 'The boards are now a day behind.', 'More copies are more work for each write. They only help if there are too many readers.', upset('ravi', 'Yesterday’s news')), // prettier-ignore
          },
          tiny(
            'You must tell a story to each friend by yourself.',
            ['Fewer friends, faster done', 'So it is with writes.'],
            ['More friends, faster done', 'Each one takes time.'],
          ),
        ),
      ],
      waves: [
        { name: 'She checks her notice', play: glad('asha', 'It’s there') },
        { name: 'Fifty notices an hour', play: glad('ravi', 'All up to date') },
      ],
      passed: 'Copies are for readers. Who writes looks at the original.',
      say: SAY,
    },
    () => ({ copies: 2, names: { tdb: 'Office', tc1: 'Board 1', tc2: 'Board 2' } }),
  ),
};
