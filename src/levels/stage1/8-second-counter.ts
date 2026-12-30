import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { fail, glad, upset } from '../plays';

const order = async (s: Stage, who: string, board: string, token: string, x: number, y: number) => {
  s.turn(who, 'back');
  s.move(who, x, y, 0, 500);
  await s.wait(600);
  s.text(board, token);
  s.turn(who, 'front');
  s.say(who, `I’m ${token}`);
  await s.wait(900);
};
const bothServe = async (s: Stage) => {
  s.show('book');
  await order(s, 'asha', 'boardA', '7', 0.3, -0.5);
  await order(s, 'imran', 'boardB', '8', -0.2, -0.6);
  s.pose(['asha', 'imran'], 'happy');
  await s.wait(700);
  s.say('asha');
};
const twoSevens = async (s: Stage) => {
  await order(s, 'asha', 'boardA', '7', 0.3, -0.5);
  await order(s, 'imran', 'boardB', '7', -0.2, -0.6);
  s.say('makerA', 'Token 7!');
  await s.wait(900);
  s.pose(['asha', 'imran'], 'sad');
  s.bump(['asha', 'imran']);
  s.say('imran', 'That’s me. Or you?');
  await s.wait(1400);
};
const closes = glad('meena', 'Then I go to A', (s) => s.text('boardB', '×'));
const dearer = glad('ravi', '₹12, all right', (s) => s.say('makerA', 'Tea costs ₹12 now'));

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Do both counters serve the same queue? Yes.' },
  { move: 'Follow', claim: 'She orders at any counter, gets a token, waits, collects.' },
  {
    move: 'Place',
    claim: 'One TokenBook keeps the next number,',
    reason: 'because there is one queue for the whole stall.',
  },
  {
    move: 'Break',
    claim: 'Two counters can’t give the same number,',
    reason: 'because one owner hands them out. In the same instant it would need a lock.',
  },
  {
    move: 'Explain',
    claim: 'One owner for one number. The cost is',
    reason: 'that both counters depend on it.',
  },
];

const next = (extra: Partial<Design['facts'][number]> = {}): Design['facts'][number] => ({
  id: 'next',
  label: 'the next free number',
  good: 'mine',
  wrong: {
    Counter: fail(
      0,
      'Two people hold a 7.',
      'Each counter counts for itself, so both start at the same number.',
      twoSevens,
    ),
    Order: fail(
      0,
      '“What was the last one?” No order knows.',
      'An order knows its own number. It never met the order before it.',
      upset('imran', 'Which number am I?'),
    ),
    MenuItem: fail(
      0,
      'Two people hold a 7.',
      'Tea counts for itself, and coffee counts for itself.',
      twoSevens,
    ),
  },
  hint: 'Both give out a 7. Who should decide the next number?',
  smaller: {
    story: 'Two counters, one queue. Who gives out the numbers?',
    options: [
      { label: 'One owner', note: 'both ask it', right: true, says: 'It says 7, then 8. Never 7 twice.' },
      { label: 'Each counter', note: 'counts alone', says: 'Both say 7.' },
    ],
  },
  ...extra,
});

const design: Design = {
  title: 'Your stall, with a second counter',
  lead: 'One card is blank. Name it yourself, the way you would call it at work.',
  cards: [
    { id: 'Order', name: 'Order', note: 'one for each order' },
    { id: 'MenuItem', name: 'MenuItem', note: 'one for each dish' },
    { id: 'Counter', name: 'Counter', note: 'there are two' },
    { id: 'mine', name: '', note: 'one for the whole stall', ourName: 'TokenBook' },
  ],
  facts: [
    next(),
    {
      id: 'token',
      label: 'this order’s number',
      good: 'Order',
      wrong: {
        '*': fail(
          0,
          'She has a tea, and nobody knows which number it is.',
          'The number of one order belongs to that order.',
          upset('asha', 'Which one is mine?'),
        ),
      },
      hint: 'Asha is 7, Imran is 8. How many of these numbers are there?',
      smaller: {
        story: 'Asha got her number. Where does it stay?',
        options: [
          { label: 'On her order', note: '', right: true, says: 'One order, one number.' },
          { label: 'On the counter', note: '', says: 'The next customer wipes it out.' },
        ],
      },
    },
    {
      id: 'price',
      label: 'today’s price',
      good: 'MenuItem',
      wrong: {
        '*': fail(
          2,
          'Tea has two prices.',
          'The price is about the dish. Anywhere else there is more than one copy, or none for the next customer.',
          upset('ravi', 'It’s cheaper over there'),
        ),
      },
      hint: 'The price changes once. How many places must change?',
      smaller: {
        story: 'Tea costs ₹12 from now on, at both counters.',
        options: [
          { label: 'On the menu', note: 'one edit', right: true, says: 'Both counters read it.' },
          { label: 'On each counter', note: 'two edits', says: 'One day you forget one.' },
        ],
      },
    },
    {
      id: 'open',
      label: 'is it open?',
      good: 'Counter',
      wrong: {
        '*': fail(
          1,
          'Counter B went home, and the whole stall closed.',
          'One counter can close while the other goes on. So each has its own “open”.',
          upset('meena', 'Both are closed?'),
        ),
      },
      hint: 'B closes at noon, A goes on. How many “is it open?” do you need?',
      smaller: {
        story: 'B closes, A stays open.',
        options: [
          { label: 'On each counter', note: 'two answers', right: true, says: 'A says yes, B says no.' },
          { label: 'Once for the stall', note: 'one answer', says: 'Yes or no?' },
        ],
      },
    },
  ],
  setup: (s) => s.show('book'),
  waves: [
    { name: 'Both counters serve', play: bothServe },
    { name: 'One counter closes at noon', play: closes },
    { name: 'The price goes up', play: dearer },
  ],
  passed: 'You named a class that nobody showed you. We called it TokenBook.',
  others: [
    {
      name: 'Also right: A7 and B7',
      text: 'Each counter counts for itself, with its own letter. No shared owner. The cost: the board must show letters, and you can’t see who came first.',
    },
  ],
  say: SAY,
  again: {
    title: 'Two ticket windows for one bus',
    lead: 'A window may close early. And a ticket may be used only once.',
    cards: [
      { id: 'Window', name: 'Window', note: 'there are two' },
      { id: 'Ticket', name: 'Ticket', note: 'one for each seat sold' },
      { id: 'mine', name: '', note: 'one for the whole bus', ourName: 'SeatBook' },
    ],
    facts: [
      {
        id: 'next',
        label: 'the next free seat',
        good: 'mine',
        wrong: {
          Window: fail(0, 'Two people sit on seat 7.', 'Each window counts for itself.', twoSevens),
          Ticket: fail(
            0,
            'No ticket knows the one before it.',
            'A ticket knows its own seat.',
            upset('imran', 'Which seat am I?'),
          ),
        },
        hint: 'Two windows, one bus. Who knows what is still free?',
        smaller: { story: '', options: [] },
      },
      {
        id: 'open',
        label: 'closing time',
        good: 'Window',
        wrong: {
          '*': fail(
            1,
            'One window went home, and nobody could buy.',
            'Each window has its own hours.',
            upset('meena', 'Both are closed?'),
          ),
        },
        hint: 'One closes at noon, one at six. How many closing times are there?',
        smaller: { story: '', options: [] },
      },
      {
        id: 'used',
        label: 'was it used?',
        good: 'Ticket',
        wrong: {
          '*': fail(
            2,
            'One person got on, and all tickets were used.',
            '“Used” is about one ticket.',
            upset('ravi', 'I haven’t travelled yet'),
          ),
        },
        hint: 'Asha got on, Ravi didn’t. How many answers are there?',
        smaller: { story: '', options: [] },
      },
    ],
    setup: (s) => s.show('book'),
    waves: [
      { name: 'Both windows sell', play: bothServe },
      { name: 'One window closes', play: closes },
      { name: 'Asha gets on', play: glad('ravi', 'Mine is still good') },
    ],
    passed: 'One owner for what may be given only once.',
    say: SAY,
  },
};

export const secondCounter: Level = {
  id: '1.8',
  title: 'Second counter',
  place: 'counters',
  minutes: 20,
  fresh: 'You name a class yourself, and take away what nobody needs',
  steps: [
    {
      type: 'read',
      title: 'The stall opens a second counter',
      text: [
        'Now two people call out token 7 at the same time.',
        'All five moves today, on your own design from the first level. No new Java.',
      ],
      next: 'Ask first',
      setup: twoSevens,
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'One question decides it',
      lead: 'Which one do you spend?',
      pick: 1,
      questions: [
        {
          ask: 'Do both counters serve the same queue?',
          answer: 'Yes. One board shows the numbers.',
          useful: true,
        },
        { ask: 'Who works at counter B?', answer: 'My cousin.', useful: false },
        { ask: 'Will there be a third counter?', answer: 'Maybe, one day.', useful: false },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'One owner, two counters',
      lead: 'The book gives out numbers. Both counters must use the same book.',
      code: 'class TokenBook {\n  private int next = 1;\n  int nextToken() { [[0]] }\n}\n\nclass Counter {\n  private final TokenBook tokens;\n\n  Counter(TokenBook tokens) {\n    [[1]]\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'return next++;', right: true, says: '' },
            { code: 'return ++next;', says: 'The first customer gets a 2.' },
            { code: 'return next;', says: 'Everybody gets a 1.' },
          ],
          means: '`next++` gives you the number, and adds one afterwards. `++next` adds first.',
        },
        {
          options: [
            { code: 'this.tokens = tokens;', right: true, says: '' },
            {
              code: 'this.tokens = new TokenBook();',
              says: 'Each counter makes its own book. Two people have a 1.',
            },
            { code: 'tokens = this.tokens;', says: 'The left side receives. This one is backwards.' },
          ],
          means: 'The book is handed in from outside. So the stall can give the same one to both.',
        },
      ],
      done: 'The stall makes one book and hands it to both counters.',
      play: bothServe,
    },
    {
      type: 'write',
      title: 'Take an order',
      lead: 'Make a new `Order` with the next number from the book, and the item. Give it back.',
      before: 'class Counter {\n  private final TokenBook tokens;\n\n  Order takeOrder(String item) {',
      after: '  }\n}',
      indent: '    ',
      accept: [/^return new Order\((this\.)?tokens\.nextToken\(\),item\);$/],
      slips: [
        { test: /^new Order/, says: 'You make it, and nobody gets it. Hand it over with `return`.' },
        { test: /^return Order\(/, says: 'A new object needs one more word in front.' },
        { test: /item,(this\.)?tokens/, says: 'The number comes first, then the item. The order counts.' },
        { test: /TokenBook/, says: '`TokenBook` is the plan. The real one here is called `tokens`.' },
        { test: /\(nextToken\(\)/, says: 'Whose method is it? The counter has a book called `tokens`.' },
        { test: /nextToken,/, says: 'Call the method with `()`.' },
        { test: /item\)$/, says: 'Nearly. Java wants a `;` at the end.' },
        { test: /"item"/, says: 'With quotes, everybody orders the word “item”.' },
      ],
      hint: '`return new Order(` … the number from `tokens`, then `item`.',
      answer: 'return new Order(tokens.nextToken(), item);',
      means: 'The book gives the number, the order keeps it. The counter only brings them together.',
      play: bothServe,
    },
    {
      type: 'trim',
      move: 'Break',
      title: 'A friend built it with eight classes',
      lead: 'It passes every test. Take away what nobody needs. After each tap, all tests run again.',
      parts: [
        {
          name: 'Stall',
          note: 'opens the counters',
          needed: true,
          says: 'Someone must make one book and hand it to both counters.',
        },
        {
          name: 'CounterManager',
          note: 'passes each call on to a counter',
          needed: false,
          says: 'It only passed calls on. Now you call the counter yourself.',
        },
        { name: 'Counter', note: 'takes orders', needed: true, says: 'Nobody could order any more.' },
        {
          name: 'TokenBookFactory',
          note: 'makes a TokenBook',
          needed: false,
          says: 'It made one thing, once. A plain “new” does the same.',
        },
        {
          name: 'TokenBook',
          note: 'gives the next number',
          needed: true,
          says: 'Two people hold a 7. It owned a decision.',
        },
        {
          name: 'Order',
          note: 'one tea for one person',
          needed: true,
          says: 'Then nobody knows who gets what.',
        },
        {
          name: 'OrderListener',
          note: 'an empty slot, for later',
          needed: false,
          says: 'Nobody listens yet. Add it on the day when somebody does.',
        },
        {
          name: 'MenuItem',
          note: 'name and price',
          needed: true,
          says: 'Now a new price must be told to every order.',
        },
      ],
      hint: 'Cover one class with your thumb and tell the story of one tea. Did you miss it?',
      done: 'Five are left, and every test still passes. Each one keeps a fact or makes a decision that no other class has.',
    },
    {
      type: 'read',
      title: 'The word for it: KISS',
      text: [
        '**Keep it simple**: the fewest parts that still pass. You did it for the village shop too.',
        'When an interviewer asks “Do you need this class?”, you say which fact it keeps, or which decision it makes. If you can’t, take it out.',
        '**Not when** fewer parts means one class with many reasons to change. You met that one at the gym.',
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Two choices, in your own words',
      lead: 'Say why there is one TokenBook, and why there is no CounterManager.',
      good: 'I have one TokenBook, because both counters serve one queue, and a number may be given only once. The cost is that both depend on it. I have no CounterManager, because it would only pass calls on. If the stall gets rules about who serves whom, I would add it.',
    },
  ],
  twin: {
    title: 'Return tickets',
    lead: 'The bus office now sells return tickets too. Those have their own numbers: R1, R2, R3.',
    facts: [
      {
        id: 'owner',
        label: 'Who gives the next return number?',
        choices: [
          { id: 'window', label: 'Each window counts its own' },
          { id: 'same', label: 'The same book, with the same number' },
          { id: 'second', label: 'A second book, only for return tickets' },
        ],
        good: 'second',
        wrong: {
          window: fail(0, 'Two people hold an R1.', 'Two windows, two counts.', twoSevens),
          same: fail(
            1,
            'R1, R4, R9. The office thinks that tickets are missing.',
            'Single tickets use up numbers too, so the return numbers have holes.',
            upset('makerA', 'Where is R2?'),
          ),
        },
        hint: 'How many rows of numbers are there now?',
        smaller: {
          story: 'Singles go 1, 2, 3. Returns go R1, R2, R3.',
          options: [
            {
              label: 'Two owners',
              note: 'one for each row',
              right: true,
              says: 'Each row counts without holes.',
            },
            { label: 'One owner', note: 'for both rows', says: 'Then one row takes numbers from the other.' },
          ],
        },
      },
      {
        id: 'class',
        label: 'Do you write a new class for it?',
        choices: [
          { id: 'yes', label: 'Yes, ReturnTokenBook' },
          { id: 'no', label: 'No, a second object of the same class' },
        ],
        good: 'no',
        wrong: {
          yes: fail(
            2,
            'Two classes with the same code, and one mistake in both.',
            'It does exactly the same work. One plan can make two objects.',
            upset('makerB', 'I fixed only one'),
          ),
        },
        hint: 'What does the second one do differently?',
        smaller: {
          story: 'Two orders of tea. How many Order classes did you write?',
          options: [
            { label: 'One', note: 'and two objects', right: true, says: 'The same here.' },
            { label: 'Two', note: 'one for each', says: 'Then a hundred orders need a hundred classes.' },
          ],
        },
      },
    ],
    waves: [
      { name: 'Both windows sell returns', play: bothServe },
      { name: 'The office checks the numbers', play: glad('makerA', 'R1, R2, R3. Good.') },
      { name: 'A mistake is fixed in the code', play: glad('makerB', 'One place') },
    ],
    passed: 'One owner for each row of numbers, and one class for both owners.',
    say: [
      {
        move: 'Place',
        claim: 'A second TokenBook object counts the returns,',
        reason: 'because they are a row of their own.',
      },
      {
        move: 'Explain',
        claim: 'I write no new class. The cost is',
        reason: 'that the stall must hand over the right one.',
      },
    ],
  },
};
