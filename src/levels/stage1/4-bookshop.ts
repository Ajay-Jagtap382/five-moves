import type { Design, Level } from '../../engine/types';
import { fail, glad, upset } from '../plays';

const CARDS = [
  { id: 'Book', name: 'Book', note: 'one for each title' },
  { id: 'BillLine', name: 'BillLine', note: 'one for each book on a bill' },
  { id: 'Bill', name: 'Bill', note: 'one for each visit' },
];

const buys = (says: string) => async (s: import('../../art/Stage').Stage) => {
  s.show('bk');
  s.move('ravi', 2.2, -0.9);
  await s.wait(800);
  s.say('ravi', says);
  await s.wait(900);
};

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Do prices change? Yes.' },
  { move: 'Follow', claim: 'Pick a book, choose how many, add it to the bill, pay.' },
  {
    move: 'Place',
    claim: 'Quantity and price paid are on BillLine,',
    reason: 'because they are about one book on one bill.',
  },
  {
    move: 'Break',
    claim: 'The book gets dearer, and yesterday’s bill stays,',
    reason: 'because the line copied the price on that day.',
  },
  { move: 'Explain', claim: 'I copy the price. The cost is', reason: 'the same number stored twice.' },
];

const design: Design = {
  title: 'Three classes, five facts',
  lead: 'Ravi buys books. Tap a fact, then its card.',
  cards: CARDS,
  facts: [
    {
      id: 'title',
      label: 'title',
      good: 'Book',
      wrong: {
        BillLine: fail(
          0,
          'One book has two names.',
          'The title was typed on every line, and one helper made a typo. It is a fact about the book.',
          upset('ravi', '“Jva Basics”?', buys('Two, please')),
        ),
        Bill: fail(
          2,
          'Two books, one title.',
          'A bill can hold many books. So a title on the bill has no room for the second.',
          upset('ravi', 'Where is the other one?'),
        ),
      },
      hint: 'Ten people buy this book. How many titles does it have?',
      smaller: {
        story: '“Java Basics” was sold ten times today.',
        options: [
          { label: 'On the book', note: 'written once', right: true, says: 'One book, one title.' },
          { label: 'On each sale', note: 'written ten times', says: 'Ten chances to make a typo.' },
        ],
      },
    },
    {
      id: 'today',
      label: 'today’s price',
      good: 'Book',
      wrong: {
        BillLine: fail(
          1,
          'Nobody can say what it costs now.',
          'Only old lines know a price. The next buyer has no line yet.',
          upset('asha', 'What does it cost?'),
        ),
        Bill: fail(
          1,
          'Nobody can say what it costs now.',
          'The price is written on somebody’s bill. The next buyer has no bill yet.',
          upset('asha', 'What does it cost?'),
        ),
      },
      hint: 'Asha has bought nothing yet, and asks for the price. Who knows it?',
      smaller: {
        story: 'A new customer points at a book and asks for the price.',
        options: [
          { label: 'The book', note: 'knows it', right: true, says: 'It is about the book, today.' },
          { label: 'A bill', note: 'knows it', says: 'Whose? They have none yet.' },
        ],
      },
    },
    {
      id: 'paid',
      label: 'price paid',
      good: 'BillLine',
      wrong: {
        Book: fail(
          1,
          'Yesterday’s bill grew overnight.',
          'The book has one price. When it changed, the old bill changed with it.',
          upset('ravi', 'I paid ₹200!'),
        ),
        Bill: fail(
          2,
          'Both books cost the same.',
          'A bill can hold two different books, and it had room for one price.',
          upset('ravi', 'The small one is cheaper'),
        ),
      },
      hint: 'The book gets dearer tonight. What must yesterday’s bill say?',
      smaller: {
        story: 'Ravi paid ₹200 yesterday. Today the book costs ₹250.',
        options: [
          {
            label: 'The line keeps ₹200',
            note: 'copied on the day',
            right: true,
            says: 'A bill is about that day.',
          },
          { label: 'It asks the book', note: 'every time', says: 'Then his old bill says ₹250.' },
        ],
      },
    },
    {
      id: 'quantity',
      label: 'quantity',
      good: 'BillLine',
      wrong: {
        Book: fail(
          0,
          'Now everybody’s bill says two.',
          'The number was written on the book, and all buyers share that book.',
          upset('asha', 'I only took one', buys('Two, please')),
        ),
        Bill: fail(
          2,
          'Both books became two.',
          'He took two of one and one of the other. The bill had room for one number.',
          upset('ravi', 'Only one of these'),
        ),
      },
      hint: 'Ravi buys two. Two of what: of the book, or of this bill’s book?',
      smaller: {
        story: 'Ravi takes two copies, Asha takes one. It is the same book.',
        options: [
          {
            label: 'On the line',
            note: 'his says 2, hers says 1',
            right: true,
            says: 'Two sales, two numbers.',
          },
          { label: 'On the book', note: 'one number for both', says: 'Is it 2 or 1?' },
        ],
      },
    },
    {
      id: 'number',
      label: 'bill number',
      good: 'Bill',
      wrong: {
        Book: fail(
          0,
          'Two buyers have the same bill number.',
          'They bought the same book, and the number was on the book.',
          upset('asha', 'That’s his number', buys('Two, please')),
        ),
        BillLine: fail(
          2,
          'One visit, two bill numbers.',
          'He bought two different books, so he got two lines, and two numbers.',
          upset('ravi', 'Which one do I keep?'),
        ),
      },
      hint: 'One visit, three different books. How many bill numbers does he get?',
      smaller: {
        story: 'Ravi buys three different books in one visit.',
        options: [
          { label: 'One number', note: 'on the bill', right: true, says: 'One visit, one bill.' },
          { label: 'Three numbers', note: 'on the lines', says: 'He would leave with three bills.' },
        ],
      },
    },
  ],
  waves: [
    { name: 'Ravi buys two copies', play: glad('ravi', 'Two, that’s right', buys('Two, please')) },
    { name: 'The book gets dearer tonight', play: glad('ravi', 'My old bill still says ₹200') },
    { name: 'He buys two different books', play: glad('ravi', 'Two lines, one bill') },
  ],
  passed:
    'A Bill has many BillLines, and each line points at one Book. An object inside another object is called **composition**.',
  others: [
    {
      name: 'Also right: the bill saves its total',
      text: 'The total can be added up each time, or saved when the bill is paid. Saved is quick to read. The cost: two numbers must agree, for ever.',
    },
  ],
  say: SAY,
  again: {
    title: 'A petrol pump',
    lead: 'The rate changes at midnight. One fact here is about the station and sounds like the car.',
    cards: [
      { id: 'Fuel', name: 'Fuel', note: 'petrol, diesel' },
      { id: 'Filling', name: 'Filling', note: 'one for each car' },
    ],
    facts: [
      {
        id: 'rate',
        label: 'today’s rate',
        good: 'Fuel',
        wrong: {
          Filling: fail(
            1,
            'After midnight, nobody knows the rate.',
            'Only old fillings have one.',
            upset('asha', 'What is it today?'),
          ),
        },
        hint: 'The next car hasn’t filled yet. Who knows the rate?',
        smaller: { story: '', options: [] },
      },
      {
        id: 'litres',
        label: 'litres filled',
        good: 'Filling',
        wrong: {
          Fuel: fail(
            0,
            'Two cars share one number.',
            'Both fill petrol, and the litres were on petrol.',
            upset('ravi', 'I took 10, not 35'),
          ),
        },
        hint: 'Two cars fill at the same time. How many numbers do you need?',
        smaller: { story: '', options: [] },
      },
      {
        id: 'paid',
        label: 'rate paid',
        good: 'Filling',
        wrong: {
          Fuel: fail(
            1,
            'Yesterday’s bill grew at midnight.',
            'The rate was read again and not copied.',
            upset('ravi', 'I paid less than that'),
          ),
        },
        hint: 'What must last night’s bill say in the morning?',
        smaller: { story: '', options: [] },
      },
      {
        id: 'tank',
        label: 'litres left in the station',
        good: 'Fuel',
        wrong: {
          Filling: fail(
            2,
            'The station ran dry, and nobody saw it.',
            'What is left is about the fuel, not about one car.',
            upset('asha', 'No petrol?'),
          ),
        },
        hint: 'After fifty cars, how many “litres left” should there be?',
        smaller: { story: '', options: [] },
      },
    ],
    waves: [
      { name: 'Two cars fill at once', play: glad('ravi', '10 litres, right') },
      { name: 'The rate changes at midnight', play: glad('ravi', 'My bill stays') },
      { name: 'The tank runs low', play: glad('asha', 'They ordered more in time') },
    ],
    passed:
      'Two facts are called litres, and they live in different places. The word doesn’t decide, the question does: one for each what?',
    say: SAY,
  },
};

export const bookshop: Level = {
  id: '1.4',
  title: 'Bookshop bill',
  place: 'books',
  minutes: 18,
  fresh: 'One object inside another, and a constructor',
  steps: [
    {
      type: 'read',
      title: '“Ravi bought two, and now every bill says two”',
      text: [
        'The shop has a Book class, and everything was written on it. That worked until the second customer came.',
        'This one is a favourite in interviews: a shop, a cart, a bill.',
      ],
      setup: upset('asha', 'I only took one'),
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Ask the owner two things',
      lead: 'Which answers change your classes?',
      pick: 2,
      questions: [
        { ask: 'Do prices change?', answer: 'Every few weeks.', useful: true },
        { ask: 'Can one bill have different books?', answer: 'Of course.', useful: true },
        { ask: 'How many shelves are there?', answer: 'Three.', useful: false },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'He picks a book',
          question: 'What must we know about the book itself?',
          options: [
            { label: 'title and today’s price', right: true },
            { label: 'who bought it last', says: 'The next buyer doesn’t care.' },
            { label: 'how many he wants', says: 'That is about him, not about the book.' },
          ],
          play: (s) => s.show('bk'),
        },
        {
          title: 'He takes two',
          question: 'What do we write down for this sale?',
          options: [
            { label: 'quantity and price paid', right: true },
            { label: 'only the title', says: 'Then we can’t work out what he pays.' },
            { label: 'the colour of the cover', says: 'It doesn’t change the bill.' },
          ],
          play: (s) => s.move('ravi', 2.2, -0.9),
        },
        {
          title: 'He leaves with one paper',
          question: 'What is there once for the whole visit?',
          options: [
            { label: 'a bill number', right: true },
            { label: 'a quantity', says: 'He may take two of one book and one of another.' },
            { label: 'a title', says: 'There can be many titles on one bill.' },
          ],
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'New Java: the constructor',
      text: [
        'A **constructor** runs once, when the object is made. It has the same name as the class. In TypeScript the word is `constructor`.',
        'That makes it the right moment to copy today’s price.',
        '`this.price` means: the price of this object. `final` means: set once, never changed.',
      ],
    },
    {
      type: 'code',
      title: 'Copy the price on the day',
      lead: 'The line gets a book and a quantity. What does it write down?',
      code: 'class BillLine {\n  final Book book;\n  final int quantity;\n  final int pricePaid;\n\n  BillLine(Book book, int quantity) {\n    this.book = book;\n    this.quantity = quantity;\n    this.pricePaid = [[0]];\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'book.todayPrice', right: true, says: '' },
            { code: 'pricePaid', says: 'It copies itself, and it is still empty.' },
            { code: 'todayPrice', says: 'Whose price? Ask the book.' },
          ],
          means: 'The number is copied now. Tomorrow the book may say something else.',
        },
      ],
      done: 'The left side receives, the right side gives.',
    },
    {
      type: 'write',
      title: 'Add up the bill',
      lead: 'The loop visits every line. Write what happens for one line.',
      before: 'int total() {\n  int sum = 0;\n  for (BillLine line : lines) {',
      after: '  }\n  return sum;\n}',
      indent: '    ',
      accept: [/^sum(\+=|=sum\+)\(?line\.(quantity\*line\.pricePaid|pricePaid\*line\.quantity)\)?;$/],
      slips: [
        { test: /^sum=line\./, says: 'Only the last line is left. Two books, one price.' },
        { test: /^sum(\+=|=sum\+)line\.pricePaid;?$/, says: 'Ravi took two, and pays for one.' },
        { test: /^sum(\+=|=sum\+)line\.quantity;?$/, says: 'That counts the books. We need rupees.' },
        { test: /todayPrice/, says: 'That is the price of today. The bill is from yesterday.' },
        { test: /^sum(\+=|=sum\+)(quantity|pricePaid)/, says: 'Whose? The loop calls it `line`.' },
        { test: /pricePaid$|quantity$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'Add to `sum`: how many of this line, times what one cost.',
      answer: 'sum += line.quantity * line.pricePaid;',
      means: '`+=` adds to what is already there. `for (BillLine line : lines)` is Java’s `for … of`.',
      play: glad('ravi', '₹400, right'),
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'pick',
      title: 'A quick one, from somewhere else',
      lead: 'A dry cleaner gets a coat and two shirts from one customer. Each piece has a paper tag. Where does “is it clean?” go?',
      options: [
        {
          label: 'On the tag of each piece',
          right: true,
          says: 'The shirts can be done while the coat is still wet. One for each piece.',
        },
        {
          label: 'On the order of the customer',
          says: 'Then all three wait for the coat, or one gets lost.',
        },
        { label: 'On the kind, “shirt”', says: 'Then every shirt in the shop is clean.' },
      ],
    },
  ],
  twin: {
    title: 'A fruit stall gives a discount',
    lead: 'Asha buys mangoes and bananas, and gets ₹20 off, because she comes every day.',
    cards: [
      { id: 'Fruit', name: 'Fruit', note: 'one for each kind' },
      { id: 'SaleLine', name: 'SaleLine', note: 'one for each kind in a sale' },
      { id: 'Sale', name: 'Sale', note: 'one for each visit' },
    ],
    facts: [
      {
        id: 'weight',
        label: 'how many kilos',
        good: 'SaleLine',
        wrong: {
          Fruit: fail(
            0,
            'Now everybody buys two kilos.',
            'The weight was written on mango, for all buyers.',
            upset('ravi', 'I took one kilo'),
          ),
          Sale: fail(
            0,
            'Mangoes and bananas weigh the same.',
            'One visit had room for one weight.',
            upset('asha', 'Two of these, one of those'),
          ),
        },
        hint: 'Two kilos of what?',
        smaller: {
          story: 'Two kilos of mango, one of banana, one visit.',
          options: [
            { label: 'One for each line', note: '', right: true, says: 'Two lines, two weights.' },
            { label: 'One for the visit', note: '', says: 'Two or one?' },
          ],
        },
      },
      {
        id: 'paid',
        label: 'price paid for a kilo',
        good: 'SaleLine',
        wrong: {
          Fruit: fail(
            1,
            'Yesterday’s bill grew.',
            'The price was read again and not copied.',
            upset('asha', 'I paid less'),
          ),
          Sale: fail(
            0,
            'Mangoes cost the same as bananas.',
            'One visit had room for one price.',
            upset('asha', 'Bananas are cheaper'),
          ),
        },
        hint: 'Mangoes get dearer tomorrow. What must today’s bill say?',
        smaller: {
          story: 'Today ₹80, tomorrow ₹90.',
          options: [
            { label: 'Copied on the line', note: '', right: true, says: 'Today stays ₹80.' },
            { label: 'Asked from Fruit', note: '', says: 'Tomorrow today’s bill says ₹90.' },
          ],
        },
      },
      {
        id: 'discount',
        label: '₹20 off',
        good: 'Sale',
        wrong: {
          Fruit: fail(
            2,
            'Everybody gets ₹20 off.',
            'The discount was written on the fruit.',
            upset('ravi', 'Me too?'),
          ),
          SaleLine: fail(
            2,
            'She got ₹40 off.',
            'Two lines, and each one took ₹20 away.',
            upset('ravi', 'Twice?'),
          ),
        },
        hint: 'She gets it once for the visit. How many lines does she have?',
        smaller: {
          story: 'One visit, two kinds of fruit, ₹20 off in all.',
          options: [
            { label: 'On the sale', note: 'once', right: true, says: '₹20 in all.' },
            { label: 'On each line', note: 'twice', says: '₹40.' },
          ],
        },
      },
    ],
    waves: [
      { name: 'Two kinds of fruit', play: glad('asha', 'Two kilos and one') },
      { name: 'Mangoes get dearer', play: glad('asha', 'My bill stays') },
      { name: 'She gets ₹20 off', play: glad('asha', 'Thank you!') },
    ],
    passed: 'The discount is once for each visit. So it sits one step higher than the prices.',
    say: [
      { move: 'Place', claim: 'The discount is on Sale,', reason: 'because she gets it once for the visit.' },
      {
        move: 'Explain',
        claim: 'I keep it as an amount. The cost is',
        reason: 'that the total is no longer only the sum of the lines.',
      },
    ],
  },
};
