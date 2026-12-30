import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';
import { onMap, trip } from './map';

const slow = async (s: Stage) => {
  s.say('asha', 'Still looking …');
  for (let i = 0; i < 3; i++) {
    s.bump('db');
    await s.wait(450);
  }
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'What do people search by? The name.' },
  {
    move: 'Break',
    claim: 'Each search reads a million rows,',
    reason: 'so it gets slower as we grow.',
  },
  { move: 'Place', claim: 'An index on the name. None on facts that nobody searches by.' },
  {
    move: 'Explain',
    claim: 'An index,',
    reason:
      'because we search far more than we add. The cost is that each new product also updates the index, and it takes space.',
  },
];
const NAMES = 'Asha Bala Chand Deepa Esha Farid Gita Hari Indu Jaya Kiran Lata Mohan Nina Om Pooja Qasim Ravi Sana Tara Uma Vijay Wahid Xena Yash Zoya Amit Beena Dev Isha Neel'.split(' '); // prettier-ignore
// The same order each time, and it looks like none.
const MESSY = NAMES.map((n, i) => ({ n, k: (i * 17 + 11) % 31 }))
  .sort((a, b) => a.k - b.k)
  .map((x) => x.n);

const design = onMap(
  {
    title: 'Which columns get an index?',
    lead: 'A million products with name, category, price, photo and colour. People type a name. Each index is one more sorted list.',
    facts: [
      decide(
        'which',
        'You make an index …',
        [
          ['none', 'on nothing: 0 coins'],
          ['name', 'on the name: 1 coin'],
          ['all', 'on all five: 5 coins'],
        ],
        'name',
        'How do you find a word in a book of a thousand pages?',
        {
          none: fail(0, 'Four seconds for one shoe.', 'It reads a million rows, one after the other. You did that with 31 cards.', upset('asha', 'Forget it', slow)), // prettier-ignore
          all: fail(1, 'Saving one new shoe takes for ever.', 'Each new row must be put in its place in five lists. And nobody searches by photo.', upset('ravi', 'Still saving …', slow)), // prettier-ignore
        },
        tiny(
          'A cookbook. You look for dishes by name.',
          ['A list of names at the end', 'One list, used every day.'],
          ['Also by page weight, colour, smell', 'Five lists to write for each recipe.'],
        ),
      ),
      decide(
        'middle',
        '“Find **shoe** anywhere in the name”, like in “red shoe”.',
        [
          ['same', 'The same index does that'],
          ['text', 'That needs a text index, one entry for each word'],
        ],
        'text',
        'A phone book is sorted by the first letter. Find everybody whose name ends in “a”.',
        {
          same: fail(2, 'For “red shoe” it reads all rows again.', 'A sorted list helps only when you know how the word begins.', upset('asha', 'I typed shoe!', slow)), // prettier-ignore
        },
        tiny(
          'A sorted list of names. Who has “vi” in the middle?',
          ['Read all, or make another list', 'Right, the order doesn’t help.'],
          ['Look under V', 'Ravi is under R.'],
        ),
      ),
    ],
    waves: [
      { name: 'Asha types a name', play: glad('asha', 'There it is', trip('s1', 'db')) },
      { name: 'A hundred new shoes', play: glad('ravi', 'All saved') },
      { name: 'Asha types “shoe”', play: glad('asha', 'Red, blue, brown …', trip('s1', 'db')) },
    ],
    passed: 'One sorted list for the question that people really ask.',
    others: [
      {
        name: 'Also right: name and category',
        text: 'If people also click on “sports shoes”, a second index pays for itself. Two lists to update is still fine.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Two facts at once',
        lead: '“Hotels in Pune below ₹3000.” The city is exact, the price is a range.',
        facts: [
          decide(
            'order',
            'One index on both. In which order?',
            [
              ['city', 'City first, then price'],
              ['price', 'Price first, then city'],
            ],
            'city',
            'Think of a sorted list. Where are the hotels that you want?',
            {
              price: fail(0, 'It reads all cheap hotels of the whole country.', 'Sorted by price first, Pune is scattered everywhere. City first: all of Pune is together, sorted by price.', upset('ravi', 'I’m in Pune!', slow)), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'Pune, below ₹3000', play: glad('ravi', 'Seven hotels', trip('s1', 'db')) }],
        passed: 'First what must be equal, then what is a range. It is a favourite question.',
        say: SAY,
      },
      () => ({ index: 1 }),
    ),
  },
  (p) => ({ index: { none: 0, name: 1, all: 5 }[p.which ?? 'none'] }),
  9,
);

export const index: Level = {
  id: '4.6',
  title: 'Find it fast',
  place: 'net',
  minutes: 25,
  fresh: 'An index, found with your own hands',
  steps: [
    {
      type: 'read',
      title: 'The search gets slower each week',
      text: [
        'The shop has a million products now. Searching for one takes four seconds. Nobody changed the code.',
        'Before I tell you anything, do it yourself, with 31 cards.',
      ],
      setup: upset('asha', 'Four seconds!', slow),
    },
    {
      type: 'search',
      title: 'Find Ravi',
      lead: 'The cards lie in no order. Turn them, until you have him.',
      names: MESSY,
      find: 'Ravi',
      sorted: false,
      done: (looks) =>
        `${looks} ${looks === 1 ? 'look. That was luck' : 'looks'}. With 31 cards in no order it takes about 16 on average. With a million, half a million.`,
    },
    {
      type: 'search',
      title: 'Find Ravi again',
      lead: 'Now they are sorted from A to Z. Start in the middle: is he before or after? **Five looks** are enough.',
      names: [...NAMES].sort(),
      find: 'Ravi',
      sorted: true,
      done: (looks) =>
        `${looks} ${looks === 1 ? 'look' : 'looks'}.${looks > 5 ? ' Five are always enough: open the middle card, and forget the half where he can’t be.' : ''} Each look throws away half of the cards. With a million, 20 looks are enough.`,
    },
    {
      type: 'read',
      title: 'That is an index',
      text: [
        'An **index** is a sorted list beside the table: name, and where the row is. The table stays as it is.',
        'It isn’t free. Each new product must also be put in the right place in the list. And the list takes space.',
      ],
      code: 'CREATE INDEX by_name ON products (name);',
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'sum',
      title: 'How many halves?',
      lead: 'Take 1,000,000 rows and halve them, again and again, until one is left. Count how often. Guess first, then try it on paper.',
      sums: [
        {
          ask: 'Halving a million until 1 is left',
          unit: 'times',
          answer: 20,
          near: 0.06,
          low: 'More. After 10 times you still have about 1,000.',
          high: 'Fewer. 10 times takes you from a million to about 1,000. And from 1,000 to 1?',
          means:
            'About 20. Remember the trick: ten halvings divide by about a thousand. A real index is wider than that, and needs only three or four steps to the disk.',
        },
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'A contact list with ten thousand people',
      lead: 'You search by name. A call comes in, and you have only the number. And your friend knows only the last four digits.',
      facts: [
        decide(
          'call',
          'A call: whose number is it?',
          [
            ['second', 'A second index, on the number'],
            ['name', 'The index on the name is enough'],
          ],
          'second',
          'Can you find a number in a phone book?',
          {
            name: fail(0, 'It has stopped ringing before the name is there.', 'Sorted by name says nothing about numbers.', upset('asha', 'Who was that?', slow)), // prettier-ignore
          },
          tiny(
            'You have a number, and a phone book sorted by name.',
            ['You need another book', 'Sorted by number.'],
            ['Read it from the start', 'Good night.'],
          ),
        ),
        decide(
          'end',
          'Find by the last four digits.',
          [
            ['back', 'Save the number backwards too, with an index'],
            ['same', 'The index on the number does it'],
          ],
          'back',
          'A sorted list helps when you know the beginning. How can the end become a beginning?',
          {
            same: fail(1, 'It reads all ten thousand again.', 'The list is sorted by the first digits.', upset('ravi', 'It ends with 4711!', slow)), // prettier-ignore
          },
          tiny(
            'Find all words that end in “ing”.',
            ['Sort the words written backwards', 'gni… all together. Clever.'],
            ['Look under I', 'There is “ink”.'],
          ),
        ),
      ],
      waves: [
        { name: 'The phone rings', play: glad('asha', 'It’s Meena!', trip('s1', 'db')) },
        { name: '“It ends with 4711”', play: glad('ravi', 'Found', trip('s1', 'db')) },
      ],
      passed: 'One list for each question, and a trick for the end of a word.',
      say: SAY,
    },
    () => ({ index: 1 }),
  ),
};
