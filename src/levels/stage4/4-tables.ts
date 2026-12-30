import type { Design, Level } from '../../engine/types';
import { fail, glad, put, tiny, upset } from '../plays';
import { phones, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Which questions will people ask? “Which orders did Asha make?”' },
  { move: 'Follow', claim: 'She buys two things in one order.' },
  {
    move: 'Place',
    claim: 'The quantity needs a table of its own,',
    reason: 'because there is one for each product in each order.',
  },
  {
    move: 'Break',
    claim: 'She changes her number, and I change one row. The price paid stays,',
    reason: 'because it is another fact.',
  },
  {
    move: 'Explain',
    claim: 'Each current fact once,',
    reason: 'so one change is enough. The cost is joining tables to read an order.',
  },
];

const design: Design = {
  title: 'Four tables, seven facts',
  lead: 'It is the bookshop from 1.4, with tables in place of classes. One for each what?',
  cards: [
    { id: 'users', name: 'users', note: 'one row for each person' },
    { id: 'products', name: 'products', note: 'one row for each product' },
    { id: 'orders', name: 'orders', note: 'one row for each order' },
    { id: 'lines', name: 'order_lines', note: 'one row for each product in an order' },
  ],
  facts: [
    put(
      'phone',
      'phone number',
      'users',
      'It is in forty rows. How many Ashas are there?',
      {
        orders: fail(0, 'New number, and 39 old orders still call the old one.', 'She ordered forty times, so it was written forty times.', upset('asha', 'I changed it!')), // prettier-ignore
        products: fail(0, 'The shoe has a phone number.', 'It is about a person.', upset('asha', 'Call the shoe?')), // prettier-ignore
        lines: fail(0, 'New number, and a hundred rows with the old one.', 'One for each thing she ever bought.', upset('asha', 'I changed it!')), // prettier-ignore
      },
      tiny(
        'One user, three orders, a new number.',
        ['Written with the user', 'One change.'],
        ['Written on each order', 'Three changes. Did you forget one?'],
      ),
    ),
    put(
      'today',
      'price today',
      'products',
      'Who has a price, even if nobody buys?',
      {
        users: fail(1, 'Every person has a price for shoes.', 'The price is one for each product.', upset('ravi', 'Mine is higher?', phones('₹400', '₹500'))), // prettier-ignore
        orders: fail(1, 'Nobody ordered the new shoe yet. What does it cost?', 'It is known before any order.', upset('ravi', 'How much?')), // prettier-ignore
        lines: fail(1, 'Nobody ordered the new shoe yet. What does it cost?', 'It is known before any order.', upset('ravi', 'How much?')), // prettier-ignore
      },
      tiny(
        'A new shoe comes in. Nobody has bought it.',
        ['The product knows its price', 'You can put it in the window.'],
        ['The order knows it', 'There is none.'],
      ),
    ),
    put(
      'paid',
      'price paid',
      'lines',
      'The price changes tomorrow. What must her old bill say?',
      {
        users: fail(1, 'She has one “price paid” for everything.', 'She bought two things at two prices.', upset('asha', 'For which one?')), // prettier-ignore
        products: fail(1, 'The price went up, and so did last year’s bill.', 'That is the price of today. What she paid is another fact.', upset('asha', 'I paid ₹400!', phones('₹500'))), // prettier-ignore
        orders: fail(2, 'Shoes and a shirt, with one price between them.', 'An order can have several products, each with its own price.', upset('ravi', 'What was the shirt?')), // prettier-ignore
      },
      tiny(
        'Yesterday ₹400, today ₹500. She bought it yesterday.',
        ['₹400 is on the line of her order', 'For ever.'],
        ['Look at today’s price', 'Her old bill is wrong.'],
      ),
    ),
    put(
      'many',
      'how many',
      'lines',
      'Two shoes and one shirt. One number?',
      {
        users: fail(2, 'Asha: 3. Three what?', 'It is about a product in an order.', upset('ravi', 'Three what?')), // prettier-ignore
        products: fail(2, 'She bought two, so everybody buys two.', 'That number belongs to her order, not to the shoe.', upset('ravi', 'I wanted one!')), // prettier-ignore
        orders: fail(2, 'Two shoes and one shirt became two of each.', 'One number for the whole order.', upset('asha', 'One shirt!')), // prettier-ignore
      },
      tiny(
        'Two shoes, one shirt, one order.',
        ['A number for each product in it', '2 and 1.'],
        ['A number for the order', '2? 1? 3?'],
      ),
    ),
    put(
      'day',
      'day of the order',
      'orders',
      'She pressed “buy” once.',
      {
        users: fail(
          3,
          'Only her last day is left.',
          'She ordered forty times.',
          upset('asha', 'And in May?'),
        ),
        products: fail(3, 'The shoe was sold on one day only.', 'Many people buy it, on many days.', upset('ravi', 'And mine?')), // prettier-ignore
        lines: fail(3, 'One order, and its two lines have two days.', 'She pressed once, so once is enough. Twice can disagree.', upset('asha', 'It was Monday')), // prettier-ignore
      },
      tiny(
        'One order with ten products.',
        ['The day once, on the order', 'One day.'],
        ['The day on each line', 'Ten times the same, or not.'],
      ),
    ),
    put(
      'name',
      'name of the product',
      'products',
      'A million shoes sold. How often do you write “shoe”?',
      {
        users: fail(1, 'Asha is called “Shoe” now.', 'It is about the product.', upset('asha', 'Excuse me?')),
        orders: fail(2, 'One name for an order with two products.', 'And a list in one cell can’t be counted.', upset('ravi', '“shoe, shirt, …”?')), // prettier-ignore
        lines: fail(1, '“Shoe”, “shoes”, “Sheo”: sold how many?', 'Written on each sale, with every typo.', upset('ravi', 'Three products?')), // prettier-ignore
      },
      tiny('You rename one shoe.', ['One row in products', 'Done.'], ['On a million lines', 'Good luck.']),
    ),
    put(
      'who',
      'who bought it',
      'orders',
      'One order, how many buyers?',
      {
        users: fail(3, 'The user knows one order. She has forty.', 'A list in one cell can’t be searched. Let the order point to its user.', upset('asha', 'Where are the others?')), // prettier-ignore
        products: fail(3, 'The shoe belongs to Asha now.', 'Ravi bought one too.', upset('ravi', 'And me?')), // prettier-ignore
        lines: fail(3, 'One order, half of it for Ravi.', 'All its lines have the same buyer, so write it once.', upset('asha', 'That’s mine!')), // prettier-ignore
      },
      tiny(
        '“Show me Asha’s orders.”',
        ['Each order says whose it is', 'Pick those with her number.'],
        ['Asha has a text: “7, 12, 31 …”', 'Read, split, count.'],
      ),
    ),
  ],
  waves: [
    { name: 'Asha gets a new number', play: glad('asha', 'One row, done', trip('s1', 'db')) },
    { name: 'The price goes up', play: glad('ravi', '₹500 now, and old bills stay', phones('₹500')) },
    { name: 'Two shoes and a shirt', play: glad('asha', '2 and 1. Right') },
    { name: '“Which orders did Asha make?”', play: glad('asha', 'All forty', trip('s1', 'db')) },
  ],
  passed: 'The same question as in stage 1. Tables are classes that live on a disk.',
  others: [
    {
      name: 'Also right: the user’s name copied on the order',
      text: 'Then one table less is opened for each order. The cost: when she changes her name, old orders keep the old one. Copy only facts that rarely change, and say why.',
    },
  ],
  say: SAY,
  again: {
    title: 'A clinic: one visit, two doctors',
    lead: 'A visit can have several doctors, and a doctor has many visits.',
    cards: [
      { id: 'patients', name: 'patients', note: 'one for each person' },
      { id: 'visits', name: 'visits', note: 'one for each visit' },
      { id: 'both', name: 'visit_doctors', note: 'one for each doctor in a visit' },
    ],
    facts: [
      put('doctor', 'which doctor', 'both', 'Two doctors in one visit.', {
        patients: fail(0, 'She has one doctor for life.', 'It changes with each visit.', upset('asha', 'I had another one')), // prettier-ignore
        visits: fail(0, 'The second doctor is nowhere.', 'One cell has room for one. When both sides have many, the pair needs a table of its own.', upset('asha', 'There were two!')), // prettier-ignore
      }),
      put('when', 'day of the visit', 'visits', 'How many days for one visit?', {
        patients: fail(1, 'Only the last visit has a day.', 'She came many times.', upset('asha', 'And in May?')), // prettier-ignore
        both: fail(1, 'Two doctors, two days, one visit.', 'Written twice, and once wrong.', upset('asha', 'It was one day')), // prettier-ignore
      }),
    ],
    waves: [
      { name: 'Two doctors at once', play: glad('asha', 'Both are there') },
      { name: '“When was I here?”', play: glad('asha', 'In May') },
    ],
    passed: 'Many on both sides: the pair becomes a table. You saw it with order lines, too.',
    say: SAY,
  },
};

export const tables: Level = {
  id: '4.4',
  title: 'Where facts live',
  place: 'net',
  minutes: 45,
  fresh: 'Tables, keys, and one line of SQL',
  steps: [
    {
      type: 'read',
      title: 'Asha has a new number',
      text: [
        'Forty orders still have the old one. The courier calls a stranger.',
        'A database keeps facts in **tables**. A row is one thing, like an object. Each row has a **key**, a number that no other row has. Another table can point to it with that number.',
      ],
      code: 'users                    orders\nid  name  phone          id  user_id  day\n7   Asha  98…            31  7        Monday\n                         32  7        Tuesday',
      setup: upset('asha', 'Who did you call?'),
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'write',
      title: 'Ask the table',
      lead: '**SQL** is the language for tables. `*` means all columns. Finish the line: only the orders of user 7.',
      before: '-- all orders of Asha, who is user 7',
      after: '',
      indent: '',
      accept: [/^SELECT\*FROM orders WHERE user_id=7;$/i],
      slips: [
        { test: /^SELECT\*FROM orders;?$/i, says: 'That is everybody’s. Add `WHERE`, and which ones.' },
        { test: /==/, says: 'In SQL one `=` compares.' },
        { test: /WHERE (user|id)=/i, says: 'The column is called `user_id`.' },
        { test: /FROM users/i, says: 'The orders are in the table `orders`. It has the number of the user.' },
        { test: /=7$/, says: 'Nearly. The line ends with a `;`.' },
        { test: /Asha/i, says: 'The table has her number, 7, and not her name.' },
      ],
      hint: 'SELECT * FROM the table WHERE the column = the number;',
      answer: 'SELECT * FROM orders WHERE user_id = 7;',
      means: 'Read it aloud: select all from orders where the user is 7. It is nearly English.',
      play: glad('asha', 'My forty orders', trip('s1', 'db')),
    },
    {
      type: 'pick',
      title: 'Can the same shoe stand twice in one order?',
      lead: 'She taps “add” twice, very fast. Two requests write a line for order 31 and shoe 42.',
      code: 'UNIQUE (order_id, product_id)',
      options: [
        {
          label: 'No: the table itself refuses the second row',
          right: true,
          says: 'That is a **unique rule**. No two rows with the same pair. It holds even with ten servers, since the database is the one place where all meet. It is `Set.add` from level 3.5, for tables.',
        },
        {
          label: 'The server looks first if it’s there',
          says: 'Two servers look at the same moment, and both see nothing. You know this from seat 14.',
        },
        {
          label: 'That can’t happen',
          says: 'People tap twice. Phones send twice. It happens every day.',
        },
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A school and its courses',
    lead: 'A pupil takes many courses, and a course has many pupils. Each gets a mark in each course.',
    cards: [
      { id: 'pupils', name: 'pupils', note: 'one for each pupil' },
      { id: 'courses', name: 'courses', note: 'one for each course' },
      { id: 'takes', name: 'pupil_courses', note: 'one for each pupil in a course' },
    ],
    facts: [
      put(
        'mark',
        'the mark',
        'takes',
        'A mark for whom, and in what?',
        {
          pupils: fail(0, 'Ravi has one mark for everything.', 'He takes six courses.', upset('ravi', 'In which one?')), // prettier-ignore
          courses: fail(0, 'Everybody in maths got a C.', 'One mark for the whole course.', upset('asha', 'I worked!')), // prettier-ignore
        },
        tiny(
          'Ravi: maths A, music C.',
          ['A mark for each pair', 'Two rows.'],
          ['A mark for Ravi', 'A or C?'],
        ),
      ),
      put(
        'room',
        'the room',
        'courses',
        'Maths is in room 12. For whom?',
        {
          pupils: fail(1, 'Ravi stands in room 12 all day.', 'It changes with the course.', upset('ravi', 'And music?')), // prettier-ignore
          takes: fail(1, 'Maths moved, and 29 of 30 pupils know it.', 'One room, written thirty times.', upset('asha', 'Where are you all?')), // prettier-ignore
        },
        tiny(
          'Maths moves to room 14.',
          ['One row for maths', 'All find it.'],
          ['Thirty rows', 'One will be forgotten.'],
        ),
      ),
    ],
    waves: [
      { name: 'Marks are given', play: glad('ravi', 'A in maths!') },
      { name: 'Maths moves', play: glad('asha', 'Room 14') },
    ],
    passed: 'Many on both sides, so the pair has a table. And what is true for the pair goes there.',
    say: SAY,
  },
};
