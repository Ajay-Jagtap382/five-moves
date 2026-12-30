import answer from '../../../java/answers/3-3.java?raw';
import file from '../../../java/3-3.java?raw';
import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';

/** Card number 1 leaves its place, and goes to the front. */
const toFront = async (s: Stage) => {
  s.hide('h0', 'h1', 'h2');
  s.move('k1', 0, 0, 0.9, 350);
  await s.wait(450);
  s.move('k0', 1.6, 0, 0, 450);
  s.move('k1', -1.6, 0, 0.9, 450);
  await s.wait(550);
  s.move('k1', -1.6, 0, 0, 300);
  await s.wait(400);
  s.show('h0', 'h1', 'h2');
  await s.wait(400);
};
const halfLost = async (s: Stage) => {
  s.hide('h1', 'h2');
  await s.wait(300);
  s.move('k2', 0.5, 1.2, -0.9, 500);
  s.move('k3', 0.7, 1.5, -0.9, 500);
  await s.wait(700);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Which moves are needed? Add first, take out, find the last.' },
  { move: 'Follow', claim: 'Take the card out, its neighbours join hands, put it in front.' },
  { move: 'Place', claim: 'Each card knows the one before and the one after.' },
  { move: 'Break', claim: 'Two empty ends,', reason: 'so the first and the last card are no special case.' },
  {
    move: 'Explain',
    claim: 'I first connect the new card, and only then change the neighbours,',
    reason: 'because otherwise I lose the rest of the chain. The cost is two arrows for each card.',
  },
];

const design: Design = {
  title: 'Move a card to the front',
  lead: 'A thousand cards in a row. Somebody uses one in the middle, and it must go to the front.',
  facts: [
    decide(
      'shape',
      'How are the cards kept?',
      [
        ['array', 'In an ArrayList: place 0, 1, 2 …'],
        ['one', 'Each card knows the next one'],
        ['two', 'Each card knows the next one and the one before'],
      ],
      'two',
      'To take a card out, its two neighbours must join hands. How do you find both?',
      {
        array: fail(0, 'All 999 others had to move by one place.', 'In a list with places, putting one in front pushes everybody.', upset('ravi', 'All of them?')), // prettier-ignore
        one: fail(0, 'You have the card, and walk 500 steps to find who points at it.', 'It knows only the next one. The one before is a search from the start.', upset('ravi', 'Who holds your hand?')), // prettier-ignore
      },
      tiny(
        'Children in a row hold hands. One leaves.',
        ['Both neighbours join hands', 'Two people move.'],
        ['Everybody gets a new number', 'A whole class moves.'],
      ),
    ),
    decide(
      'ends',
      'What is before the first card?',
      [
        ['null', 'Nothing, `null`, and an `if` in each method'],
        ['empty', 'An empty card that never leaves'],
      ],
      'empty',
      'How many ifs do you need when there is always a neighbour?',
      {
        null: fail(1, 'Only the last card was moved, and it crashed.', 'One of eight `if`s was forgotten. It can be done, but few do it right under stress.', upset('asha', 'NullPointer …')), // prettier-ignore
      },
      tiny(
        'A shelf with books that fall over at the ends.',
        ['A bookend on each side', 'The end books are like all others.'],
        ['Hold the end books by hand', 'Until you forget.'],
      ),
    ),
    decide(
      'order',
      'You put card N in front. Which arrows first?',
      [
        ['new', 'First N’s own two, then its neighbours’'],
        ['head', 'First: the front points to N'],
      ],
      'new',
      'Who still knows where the old first card is?',
      {
        head: fail(2, 'Half of the chain is gone.', 'The front was the only one who knew the old first card. You changed it, and nobody knows it now.', upset('ravi', 'Where are the others?', halfLost)), // prettier-ignore
      },
      tiny(
        'You climb from one boat to the next.',
        ['Hold the new one first, then let go', 'You stay dry.'],
        ['Let go first', 'Splash.'],
      ),
    ),
  ],
  waves: [
    { name: 'One from the middle', play: glad('ravi', 'Four arrows, done', toFront) },
    { name: 'The first, the last, the only one', play: glad('asha', 'No special case') },
    { name: 'A new card in front', play: glad('ravi', 'All still there') },
  ],
  passed: 'A few arrows change, whether there are ten cards or ten million.',
  others: [
    {
      name: 'Also right: `null` at the ends, with checks',
      text: 'It works when every check is there. Test a chain with one card, that finds most faults.',
    },
  ],
  say: SAY,
  again: {
    title: 'Go back, go forward',
    lead: 'A browser remembers the pages that you visited. Each knows the one before and after.',
    facts: [
      decide(
        'back',
        'You go back two pages, and open a new one. What about the two pages in front?',
        [
          ['cut', 'The new page takes their place'],
          ['keep', 'They stay behind the new one'],
        ],
        'cut',
        'You press “forward” now. What do you expect?',
        {
          keep: fail(0, '“Forward” shows a page from another road.', 'After a new page there is no old future.', upset('asha', 'What is that?')), // prettier-ignore
        },
      ),
      decide(
        'room',
        'After a year it is 50,000 pages.',
        [
          ['last', 'Keep the newest 100, and drop at the other end'],
          ['all', 'Keep all'],
        ],
        'last',
        'Who goes back 50,000 times?',
        {
          all: fail(1, 'The browser needs more memory each day.', 'Anything that only grows, fills up one day.', upset('ravi', 'It’s slow')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Back, back, a new page', play: glad('asha', 'As I thought') },
      { name: 'A year later', play: glad('ravi', 'Still fast') },
    ],
    passed: 'The same chain, and you drop at the far end. Keep that for the next level.',
    say: SAY,
  },
};

export const chain: Level = {
  id: '3.3',
  title: 'A chain of cards',
  place: 'cards',
  minutes: 35,
  fresh: 'Objects that hold hands: a linked list',
  steps: [
    {
      type: 'read',
      title: 'Cards that hold hands',
      text: [
        'Here each card knows two others: the one before, `prev`, and the one after, `next`. There are no places 0, 1, 2. This is a **doubly linked list**.',
        'Watch number 1 go to the front. Count the hands that change.',
      ],
      code: 'class Node {\n  final int key;\n  int value;\n  Node prev, next;\n}',
      setup: toFront,
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'A, B, C hold hands. B leaves',
          question: 'Whose hands change?',
          options: [
            { label: 'A’s next, and C’s prev', right: true },
            {
              label: 'only A’s next',
              says: 'Then C still holds B’s hand, and the way back leads out of the chain.',
            },
            { label: 'everybody’s', says: 'Nobody else held B’s hand.' },
          ],
        },
        {
          title: 'B goes to the front, before A',
          question: 'How many arrows change now?',
          options: [
            { label: 'four: two of B, and one on each side', right: true },
            { label: 'two', says: 'B needs both hands, and both neighbours need one each.' },
            {
              label: 'one for each card',
              says: 'That is the good part: it doesn’t matter how long the chain is.',
            },
          ],
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'Put N in front',
      lead: '`head` is the empty card at the start. `head.next` is the old first one.',
      code: 'void addFirst(Node n) {\n  n.prev = head;\n  n.next = [[0]];\n  [[1]] = n;\n  head.next = n;\n}',
      gaps: [
        {
          options: [
            { code: 'head.next', right: true, says: '' },
            { code: 'tail', says: 'Only when the chain is empty.' },
            { code: 'null', says: 'Then everything after N is lost.' },
          ],
          means: 'N holds the old first card. Now nothing can be lost.',
        },
        {
          options: [
            { code: 'head.prev', says: 'Before the head there is nothing.' },
            { code: 'n.next', says: 'Then N would be its own neighbour. Whose `prev` has to change?' },
            { code: 'head.next.prev', right: true, says: '' },
          ],
          means: 'The old first card holds N. Only then does the head let go.',
        },
      ],
      done: 'New one first, neighbours after, the head last.',
      play: toFront,
    },
    {
      type: 'write',
      title: 'Take one out',
      lead: 'The card is `n`. The first line is there: the one before now points past `n`. Write the other one.',
      before: 'void remove(Node n) {\n  n.prev.next = n.next;',
      after: '}',
      indent: '  ',
      accept: [/^n\.next\.prev=n\.prev;$/],
      slips: [
        {
          test: /^n\.prev=|^n\.next=/,
          says: 'That changes the card that leaves. The one after it must let go.',
        },
        { test: /^n\.next\.prev=n;/, says: 'It holds `n` already. Whom should it hold now?' },
        { test: /^n\.prev\.next/, says: 'That is the line above. Now the other side.' },
        { test: /prev$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'It is a mirror of the line above: swap `prev` and `next`.',
      answer: 'n.next.prev = n.prev;',
      means: 'The two neighbours hold hands, and `n` is out.',
    },
    {
      type: 'work',
      title: 'Six arrows',
      lead: 'Write `addFirst` and `remove`. Draw three boxes on paper first. Everybody does, in interviews too.',
      file,
      answer,
      word: 'THREAD',
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'Songs in a playlist',
    lead: 'You drag a song to the top. And there is a button “again from the start”.',
    facts: [
      decide(
        'drag',
        'What changes when song 300 goes to the top?',
        [
          ['few', 'Only the songs next to it, and the top'],
          ['numbers', 'All 299 songs get a new number'],
        ],
        'few',
        'Who has to know that it moved?',
        {
          numbers: fail(0, 'The list freezes for a moment.', 'Numbers push everybody. Hands don’t.', upset('ravi', 'Hello?')), // prettier-ignore
        },
        tiny(
          'One person leaves the row and goes to the front.',
          ['Three people notice', 'Neighbours and the first one.'],
          ['All count again', 'One, two, three …'],
        ),
      ),
      decide(
        'loop',
        '“Again and again”: what comes after the last song?',
        [
          ['first', 'The first one, if “again” is on'],
          ['copy', 'A copy of the whole list'],
        ],
        'first',
        'What should the last one hold?',
        {
          copy: fail(1, 'After a night there are 40 copies.', 'The end can simply lead to the start.', upset('asha', 'My phone is full')), // prettier-ignore
        },
        tiny(
          'You run in a circle of 400 metres, ten times.',
          ['One circle', 'The end is the start.'],
          ['Ten tracks', 'Expensive.'],
        ),
      ),
    ],
    waves: [
      { name: 'Song 300 to the top', play: glad('ravi', 'At once', toFront) },
      { name: 'It plays all night', play: glad('asha', 'Again!') },
    ],
    passed: 'Only the neighbours change, and the end may lead to the start.',
    say: SAY,
  },
};
