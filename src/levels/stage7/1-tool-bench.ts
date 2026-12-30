import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Which question is asked again and again: the last one, the next one, a neighbour?' },
  { move: 'Follow', claim: 'Put some in, ask the question, take one out.' },
  {
    move: 'Place',
    claim: 'A pile for undo, a sorted set for “what ends next”,',
    reason: 'because each of them answers this one question with one look.',
  },
  {
    move: 'Break',
    claim: 'Two things with the same time. A sorted set needs a second rule, or one gets lost.',
  },
  {
    move: 'Explain',
    claim: 'I choose the tool by the question,',
    reason:
      'because a plain list answers all of them, and slowly. The cost: each new thing must be sorted in.',
  },
];

const design: Design = {
  title: 'Five troubles, five tools',
  lead: 'Which tool answers each question with one look?',
  facts: [
    decide(
      'undo',
      'Take back the last line that was drawn',
      [
        ['pile', 'A pile: `Deque`, with `push` and `pop`'],
        ['set', 'A sorted set: `TreeSet`'],
      ],
      'pile',
      'Which one comes back first: the newest or the smallest?',
      {
        set: fail(0, 'Undo took back the line whose name comes first in the alphabet.', 'Undo asks for the newest. That is the top of a pile.', upset('ravi', 'Not that one!')), // prettier-ignore
      },
      tiny(
        'Plates in a canteen.',
        ['You take the one on top', 'Last in, first out.'],
        ['You take the smallest', 'And lift all the others?'],
      ),
    ),
    decide(
      'neighbour',
      'Is ten to eleven free, among a thousand bookings?',
      [
        ['map', 'A sorted map: `TreeMap`, look at the one just before'],
        ['list', 'A list, look at all'],
      ],
      'map',
      'If they are sorted by start, how many can clash with you?',
      {
        list: fail(1, 'A thousand looks, for one booking.', 'Sorted by start, only the last one that begins before you end can clash. `lowerEntry` finds it.', upset('asha', 'Still looking …')), // prettier-ignore
      },
      tiny(
        'Is house 15 taken? The houses stand in order.',
        ['Look between 14 and 16', 'One look.'],
        ['Ring at every door', 'All day.'],
      ),
    ),
    decide(
      'end',
      'Which parking pass ends next?',
      [
        ['number', 'A sorted set by end, then by number'],
        ['only', 'A sorted set, by its end alone'],
        ['find', 'A list, and I look for the smallest'],
      ],
      'number',
      'Two passes end on the same day. What does a set do with two equal things?',
      {
        only: fail(2, 'Two passes end on Friday. One of them has disappeared.', 'A set keeps only one of two equal things. A second rule, such as the number, makes them different.', upset('ravi', 'Where is my pass?')), // prettier-ignore
        find: fail(2, 'A thousand looks, each morning, for one pass.', 'Keep them sorted, and the first is always the next.', upset('ravi', 'Not again')), // prettier-ignore
      },
      tiny(
        'Milk in a shop.',
        ['The oldest stands in front', 'One look.'],
        ['Anywhere', 'You read every carton.'],
      ),
    ),
    decide(
      'box',
      'What does a gift box weigh, with chocolates and smaller boxes in it?',
      [
        ['same', 'A box and a chocolate both answer `grams()`. A box asks what is in it'],
        ['if', 'One method that asks: is it a box, or a chocolate, or …'],
      ],
      'same',
      'A small box is in a big box. Do you ask them different questions?',
      {
        if: fail(3, 'Now there are candles in it too. The method is opened again.', 'If both answer the same question, a box can hold anything. It’s the Composite pattern.', upset('asha', 'And the candle?')), // prettier-ignore
      },
      tiny(
        'How many people live in this street?',
        ['Each house says its number, you add', 'A house with flats asks its flats.'],
        ['You have a rule for each kind of house', 'And then they build a new kind.'],
      ),
    ),
  ],
  waves: [
    { name: 'Undo', play: glad('ravi', 'Exactly that one') },
    { name: 'A thousand bookings', play: glad('asha', 'Free! That was quick') },
    { name: 'Two passes end on Friday', play: glad('ravi', 'Both are there') },
    { name: 'A box in a box', play: glad('asha', '230 grams') },
  ],
  passed:
    'First the question, then the tool. In a round, say the question aloud. The tool follows by itself.',
  say: SAY,
  again: {
    title: 'Two more for the bench',
    lead: 'The same way: which question is asked again and again?',
    facts: [
      decide(
        'call',
        'A list of reminders. Each minute: which are due?',
        [
          ['queue', 'A `PriorityQueue`, earliest first'],
          ['map', 'A map from time to reminder'],
        ],
        'queue',
        'Two reminders for nine o’clock.',
        {
          map: fail(0, 'Milk and medicine at nine. Only the milk rang.', 'A map has one value for each key. The second one wrote over the first.', upset('asha', 'My medicine!')), // prettier-ignore
        },
      ),
      decide(
        'words',
        'Find “invoice” in a million mails.',
        [
          ['lists', 'For each word, a list of the mails that it’s in'],
          ['read', 'Read each mail'],
        ],
        'lists',
        'What is at the end of a thick school book?',
        {
          read: fail(1, 'After a minute it was at mail 40,000.', 'The word list is an inverted index. It’s made before anybody searches.', upset('ravi', 'Hello?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Nine o’clock', play: glad('asha', 'Milk and medicine') },
      { name: 'A search', play: glad('ravi', 'Found it') },
    ],
    passed: 'That is the whole bench. All that the hall asks for is on it.',
    say: SAY,
  },
};

export const toolBench: Level = {
  id: '7.1',
  title: 'The tool bench',
  place: 'tools',
  minutes: 30,
  fresh: 'A pile, a sorted map, a sorted set, a box in a box, a word list',
  steps: [
    {
      type: 'read',
      title: 'Five tools before you go in',
      text: [
        'Some answers in the hall use Java that no level needed so far. You try each one here, so that nothing in there is a surprise.',
        'If you know one already, it takes you ten seconds.',
      ],
      next: 'The first one',
    },
    {
      type: 'code',
      title: '1. A pile, for undo',
      lead: 'You drew three lines. Undo takes away the last one, and redo brings it back. A `Deque` is a pile: `push` puts on top, `pop` takes from the top.',
      code: 'class Drawing {\n  Deque<String> done = new ArrayDeque<>();\n  Deque<String> undone = new ArrayDeque<>();\n\n  void draw(String line) {\n    done.push(line);\n    [[0]]\n  }\n  void undo() {\n    if (!done.isEmpty()) [[1]]\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'undone.clear();', right: true, says: '' },
            { code: 'undone.push(line);', says: 'Then redo would draw it a second time. It was just drawn.' },
            { code: '// nothing', says: 'Undo, draw something new, redo: now an old line lies over the new one.' }, // prettier-ignore
          ],
          means: 'A new line ends the old future.',
        },
        {
          options: [
            { code: 'done.pop();', says: 'It’s gone. Redo has nothing to bring back.' },
            { code: 'undone.push(done.pop());', right: true, says: '' },
            { code: 'undone.push(done.peek());', says: '`peek` only looks. The line stays in the drawing too.' }, // prettier-ignore
          ],
          means: 'From the top of one pile to the top of the other.',
        },
      ],
      done: 'If each line can undo itself, this is called the Command pattern.',
    },
    {
      type: 'code',
      title: '2. A sorted map, for the neighbour',
      lead: 'A hundred bookings in a day. Is ten to eleven free? `TreeMap` keeps its keys sorted, and `lowerEntry(x)` gives the last one before x.',
      code: 'class Hall {\n  TreeMap<Integer, Integer> busy = new TreeMap<>();  // from -> to\n\n  boolean book(int from, int to) {\n    var before = busy.lowerEntry([[0]]);\n    if (before != null && before.getValue() [[1]]) return false;\n    busy.put(from, to);\n    return true;\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'to', right: true, says: '' },
            { code: 'from', says: 'You want 10 to 12, and somebody has 11 to 12. That one starts after your 10, so you’d miss it.' }, // prettier-ignore
          ],
          means: 'The last one that starts before I end. All earlier ones end even earlier.',
        },
        {
          options: [
            { code: '>= from', says: 'It ends at ten, you start at ten. You would refuse that.' },
            { code: '> from', right: true, says: '' },
            { code: '< from', says: 'That is just the one that doesn’t clash.' },
          ],
          means: 'It ends after I start, so we clash. Touching is fine.',
        },
      ],
      done: 'One look, however many bookings there are.',
    },
    {
      type: 'code',
      title: '3. A sorted set, for what ends next',
      lead: 'A thousand parking passes. Which one ends next? A `TreeSet` is always sorted. `first()` shows the smallest, `pollFirst()` takes it out.',
      code: 'record Pass(int number, int endsOn) {}\n\nTreeSet<Pass> byEnd = new TreeSet<>(\n    Comparator.comparingInt(Pass::endsOn)[[0]]);\n\nvoid removeEnded(int today) {\n  while (!byEnd.isEmpty() && byEnd.first().endsOn() < today)\n    [[1]];\n}',
      gaps: [
        {
          options: [
            {
              code: '.thenComparingInt(Pass::endsOn)',
              says: 'Two that end on day 5 are still equal, and the set keeps only one of them.',
            },
            { code: '.thenComparingInt(Pass::number)', right: true, says: '' },
            { code: '.reversed()', says: 'Then the one that ends last is the first.' },
          ],
          means: 'First by the end, then by the number. So no two are equal, and none gets lost.',
        },
        {
          options: [
            { code: 'byEnd.first()', says: 'It only looks. The loop never ends.' },
            { code: 'byEnd.pollFirst()', right: true, says: '' },
            { code: 'byEnd.clear()', says: 'That throws all of them away.' },
          ],
          means: 'Take out the first, and look at the next. Stop at the first that is still good.',
        },
      ],
      done: 'The store with end times in the hall works like this.',
    },
    {
      type: 'write',
      title: '4. A box in a box',
      lead: 'A chocolate and a box are both a `Thing`, with `int grams()`. A box adds up what is in it, starting with its own 50 grams. Write the line in the loop: add the grams of `t` to `sum`.',
      before: 'public int grams() {\n  int sum = 50;\n  for (Thing t : inside)\n',
      after: '  return sum;\n}',
      indent: '    ',
      accept: [/^sum\+=t\.grams\(\);$/, /^sum=sum\+t\.grams\(\);$/, /^sum=t\.grams\(\)\+sum;$/],
      slips: [
        { test: /inside/, says: '`inside` is the whole list. In the loop, one of them is called `t`.' },
        { test: /^sum=t\.grams/, says: 'Then only the last thing counts. Add to what is there.' },
        { test: /t\.grams(?!\()/, says: 'A method is called with `()`.' },
        { test: /^return/, says: 'With `return` in the loop, you stop after the first thing.' },
      ],
      hint: '`+=` adds to what is there. And `t` answers `grams()`, whatever it is.',
      answer: 'sum += t.grams();',
      means: 'If `t` is a box, it asks the things in it, in the same way. You wrote one line for boxes in boxes in boxes. This is the Composite pattern.', // prettier-ignore
    },
    {
      type: 'pick',
      title: '5. A word list, for search',
      lead: 'Four short mails: 1 “invoice for May”, 2 “lunch?”, 3 “May I come”, 4 “the invoice again”. You search “invoice” in a million of them. What do you prepare?',
      options: [
        {
          label: 'A list for each word: invoice: 1, 4. may: 1, 3. lunch: 2',
          right: true,
          says: 'It’s an inverted index. To find two words, compare two lists. Its cost: a mail with 200 words changes 200 lists, so a worker does it a moment later.',
        },
        {
          label: 'An index on the text of the mail',
          says: 'It’s sorted by how the mail begins. “the invoice again” stands under T.',
        },
        { label: 'Nothing, the database is quick', says: 'It would read a million mails, for each search.' },
      ],
    },
    { type: 'design', move: 'Place', design },
    { type: 'say', title: 'Say it aloud', lines: SAY },
  ],
  twin: {
    title: 'A waiting room and a browser',
    lead: 'Two small programs. Which tool belongs in each?',
    facts: [
      decide(
        'back',
        'The back button of a browser',
        [
          ['pile', 'A pile of pages'],
          ['sorted', 'Pages, sorted by name'],
        ],
        'pile',
        'Which page do you want back?',
        {
          sorted: fail(0, 'Back from the news took her to the weather, since A to Z.', 'Back means: the newest one. That’s a pile.', upset('asha', 'Where am I?')), // prettier-ignore
        },
        tiny(
          'You leave a cave with a thread.',
          ['Back along the last piece first', 'Out you are.'],
          ['Start with the first piece', 'It’s at the entrance.'],
        ),
      ),
      decide(
        'menu',
        'A menu that has items and smaller menus. How many dishes are there?',
        [
          ['same', 'Both answer `count()`. A menu asks what is in it'],
          ['two', 'A loop for items, and one more for each level of menus'],
        ],
        'same',
        'How many levels are there next month?',
        {
          two: fail(1, 'Drinks, hot, tea, green … the third level isn’t counted.', 'If a menu and an item answer the same question, the depth doesn’t matter.', upset('ravi', 'And my green tea?')), // prettier-ignore
        },
        tiny(
          'A family tree. How many are we?',
          ['Each says: me, and what my children say', 'It works for every family.'],
          ['Count children, then grandchildren', 'And then?'],
        ),
      ),
    ],
    waves: [
      { name: 'Back', play: glad('asha', 'That’s the page') },
      { name: 'A deep menu', play: glad('ravi', '64 dishes') },
    ],
    passed: 'A pile, and a box in a box. You saw the question first.',
    say: SAY,
  },
};
