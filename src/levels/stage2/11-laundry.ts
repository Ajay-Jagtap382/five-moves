import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { NOBODY } from '../../engine/judge';
import { fail, glad, put, upset } from '../plays';

const dearer = async (s: Stage) => {
  s.text('price', '₹40');
  await s.wait(600);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Can part of an order be collected?' },
  { move: 'Follow', claim: 'Count, tag, wash, iron, give back.' },
  { move: 'Place', claim: 'The step belongs to each garment,', reason: 'because one shirt can be late.' },
  { move: 'Break', claim: 'A new kind of cloth is one new price.' },
  {
    move: 'Explain',
    claim: 'I track garments and not bags, because losses happen to one shirt. The cost is',
    reason: 'a tag on each piece.',
  },
];
const one = (story: string, right: [string, string], wrong: [string, string]) => ({
  story,
  options: [
    { label: right[0], note: '', says: right[1], right: true },
    { label: wrong[0], note: '', says: wrong[1] },
  ],
});

const design: Design = {
  title: 'Three classes, seven facts',
  lead: 'Two of the facts are there to trick you. Nobody needs them, or they can be worked out.',
  cards: [
    { id: 'Order', name: 'LaundryOrder', note: 'one for each visit' },
    { id: 'Garment', name: 'Garment', note: 'one for each piece' },
    { id: 'PriceList', name: 'PriceList', note: 'one for the shop' },
  ],
  facts: [
    put(
      'step',
      'received, washing, ready',
      'Garment',
      'Five shirts, one is still wet. How many answers do you need?',
      {
        Order: fail(0, 'Four dry shirts wait for one wet one.', 'One step for the whole bag.', upset('asha', 'Can I have the other four?')), // prettier-ignore
        PriceList: fail(0, 'All shirts of the town are washing.', 'The step was written on the kind.', upset('asha', 'Mine too?')), // prettier-ignore
        aside: fail(0, 'Where is the fifth shirt?', 'Nobody wrote down how far each piece is.', upset('asha', 'I brought five!')), // prettier-ignore
      },
      one('Two shirts. One is dry.', ['A step for each shirt', 'One can go home.'], ['A step for the bag', 'Is it ready or not?']), // prettier-ignore
    ),
    put(
      'kind',
      'what it is: shirt, coat',
      'Garment',
      'One bag has a coat and two shirts.',
      {
        Order: fail(2, 'Curtains and shirts in one bag, and one word for both.', 'The bag had room for one kind.', upset('ravi', 'And my curtains?')), // prettier-ignore
        PriceList: fail(0, 'Five pieces, and nobody knows which is which.', 'The list knows all kinds, but not what is in your bag.', upset('asha', 'Which one is mine?')), // prettier-ignore
        aside: fail(0, 'What are we looking for?', 'Without the kind, a lost piece can’t be described.', upset('asha', 'The blue shirt!')), // prettier-ignore
      },
      one('A coat and a shirt in one bag.', ['Written on each piece', 'Two pieces, two words.'], ['Written on the bag', 'Coat or shirt?']), // prettier-ignore
    ),
    put(
      'today',
      'price today',
      'PriceList',
      'Somebody without an order asks: what does a coat cost?',
      {
        Order: fail(1, 'Every order has its own price for tonight.', 'Copied into each order, and changed in some.', upset('ravi', '₹30 or ₹40?', dearer)), // prettier-ignore
        Garment: fail(1, 'Nobody can say what a coat costs.', 'Only pieces that are here know a price.', upset('ravi', 'I only want to ask')), // prettier-ignore
        aside: fail(1, 'Nobody can say what a coat costs.', 'You need it for every new order.', upset('ravi', 'So?')), // prettier-ignore
      },
      one('A new customer asks for the price.', ['The list on the wall', 'One list, everybody can read it.'], ['Some old order', 'From when?']), // prettier-ignore
    ),
    put(
      'paid',
      'price agreed for this piece',
      'Garment',
      'Prices go up tonight. What must yesterday’s bill say?',
      {
        PriceList: fail(1, 'Yesterday’s bill grew overnight.', 'You know this one from the bookshop.', upset('asha', 'You said ₹30!', dearer)), // prettier-ignore
        Order: fail(2, 'A coat costs the same as a shirt.', 'One price for the whole bag.', upset('ravi', 'For a shirt?')), // prettier-ignore
        aside: fail(1, 'Yesterday’s bill grew overnight.', 'Nobody copied the price, so it is read again.', upset('asha', 'You said ₹30!', dearer)), // prettier-ignore
      },
      one('Yesterday ₹30, today ₹40. She brought it yesterday.', ['Copied on the piece', 'She pays ₹30.'], ['Read from the list', 'She pays ₹40, and is angry.']), // prettier-ignore
    ),
    put(
      'who',
      'customer and day',
      'Order',
      'She came once, with five pieces.',
      {
        Garment: fail(0, 'Five tags with her name, and one misspelt.', 'She came once, so once is enough.', upset('asha', 'Who is Ahsa?')), // prettier-ignore
        PriceList: fail(0, 'The price list knows one customer.', 'It is about the shop, not about a visit.', upset('asha', 'And me?')), // prettier-ignore
        aside: fail(0, 'Five clean shirts, and nobody knows whose.', 'You need it to give them back.', upset('asha', 'They’re mine!')), // prettier-ignore
      },
      one('One visit, five pieces.', ['The name on the order', 'Written once.'], ['The name on each piece', 'Five times, one typo.']), // prettier-ignore
    ),
    put(
      'ready',
      '“the whole order is ready”',
      NOBODY.id,
      'Can you work it out from something that you already have?',
      {
        Order: fail(3, 'It says “ready”, and one shirt is in the wash again.', 'A second fact about the same thing. Now the two disagree.', upset('asha', 'You said it’s ready!')), // prettier-ignore
        Garment: fail(3, 'Four pieces say yes, one says no.', 'Each piece had its own opinion about the whole.', upset('asha', 'So, yes or no?')), // prettier-ignore
        PriceList: fail(3, 'The price list says “ready”.', 'For whom?', upset('asha', 'Mine?')),
      },
      one('Three pieces: ready, ready, washing. Is the order ready?', ['Look at the pieces: no', 'Always right, because it is never stored.'], ['Read a saved “ready”', 'Who set it, and when?']), // prettier-ignore
    ),
    put(
      'weight',
      'weight of the bag',
      NOBODY.id,
      'The price is for each piece. Who asks for the weight?',
      {
        Order: fail(2, 'They bought scales for nothing.', 'No rule uses the weight. You aren’t gonna need it.', upset('ravi', 'Why do you weigh it?')), // prettier-ignore
        Garment: fail(2, 'Every sock is weighed now.', 'No rule uses the weight.', upset('ravi', 'Why do you weigh it?')), // prettier-ignore
        PriceList: fail(
          2,
          'The list has a weight that nobody reads.',
          'No rule uses it.',
          upset('ravi', 'Why?'),
        ),
      },
      one('Shirts cost ₹30 each, light or heavy.', ['Leave the weight out', 'Nobody asks for it.'], ['Write it down, just in case', 'Then somebody must weigh every bag.']), // prettier-ignore
    ),
  ],
  waves: [
    { name: 'One of five shirts is late', play: glad('asha', 'I’ll take four, thanks') },
    { name: 'The price goes up tonight', play: glad('asha', 'Mine stays ₹30', dearer) },
    { name: 'A new kind: curtains', play: glad('ravi', 'One new price') },
    { name: 'A shirt goes back in the wash', play: glad('asha', 'Not ready. At least it’s honest') },
  ],
  passed:
    'What can be worked out is not stored. You asked each fact: one for each what? And you did it alone.',
  others: [
    {
      name: 'Also right: a Bill of its own',
      text: 'One class more. Good when bills are printed later, or paid in two parts.',
    },
  ],
  say: SAY,
  again: {
    title: 'A phone repair shop',
    lead: 'One phone, three faults: screen, battery, speaker. Each has its own part and price.',
    cards: [
      { id: 'Job', name: 'Job', note: 'one for each phone that comes in' },
      { id: 'Repair', name: 'Repair', note: 'one for each fault' },
    ],
    facts: [
      put(
        'step',
        'waiting for a part, done',
        'Repair',
        'The battery is done, the screen part comes on Friday.',
        {
          Job: fail(0, 'The battery was put in twice.', 'The phone said “not done”, and nobody saw which part.', upset('owner', 'It has one already!')), // prettier-ignore
        },
      ),
      put('price', 'price agreed', 'Repair', 'Screen ₹3000, battery ₹800.', {
        Job: fail(1, 'He wants only the battery. What does it cost?', 'One price for all three faults.', upset('ravi', 'Only the battery!')), // prettier-ignore
      }),
      put('number', 'number of the phone', 'Job', 'Three faults, how many phones?', {
        Repair: fail(0, 'Three repairs, and one was for another phone.', 'It was typed three times.', upset('ravi', 'That’s not mine')), // prettier-ignore
      }),
    ],
    waves: [
      { name: 'One part comes later', play: glad('owner', 'Battery done, screen on Friday') },
      { name: 'He changes his mind', play: glad('ravi', '₹800, fine') },
    ],
    passed: 'Another shop, the same shape: one visit, many small jobs, each with its own step and price.',
    say: SAY,
  },
};

export const laundryShop: Level = {
  id: '2.11',
  title: 'A laundry shop',
  place: 'laundry',
  minutes: 25,
  fresh: 'A question you have never seen, alone',
  steps: [
    {
      type: 'read',
      title: 'A new question: “Design a laundry shop”',
      text: [
        '“People bring a bag of clothes. We wash and iron them, and give them back. Sometimes one piece is late, and sometimes one is lost.”',
        'No new words today. Only you and the five moves. Say each one aloud before you tap.',
      ],
      setup: upset('asha', 'I brought five!'),
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Three questions',
      lead: 'Which answers change your classes?',
      pick: 3,
      own: {
        lead: 'First write one of your own.',
        compare: 'Would another answer lead to another class? Then it was a good one.',
      },
      questions: [
        { ask: 'Can part of an order be collected?', answer: 'Yes, people do that.', useful: true },
        { ask: 'Is the price for each piece or for the weight?', answer: 'For each piece.', useful: true },
        { ask: 'Which soap do you use?', answer: 'The blue one.', useful: false },
        { ask: 'Do prices change?', answer: 'Twice a year.', useful: true },
        { ask: 'Are you open on Sunday?', answer: 'No.', useful: false },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Asha brings five pieces',
          question: 'What gets a tag?',
          options: [
            { label: 'each piece', right: true },
            { label: 'the bag', says: 'And when one shirt is lost? The bag won’t know.' },
          ],
        },
        {
          title: 'They are washed',
          question: 'What changes now?',
          options: [
            { label: 'the step of each piece', right: true },
            { label: 'the step of the order', says: 'The coat takes longer than the shirts.' },
            { label: 'the price', says: 'It was agreed when she came.' },
          ],
        },
        {
          title: 'She comes back',
          question: '“Is my order ready?” How do you know?',
          options: [
            { label: 'look at all its pieces', right: true },
            {
              label: 'look at a saved yes or no',
              says: 'Who changes it when a shirt goes back in the wash?',
            },
          ],
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'Is the order ready?',
      lead: 'Look at every piece. One that isn’t done is enough for a no.',
      code: 'boolean isReady() {\n  for (Garment g : garments)\n    if ([[0]]) return false;\n  return [[1]];\n}',
      gaps: [
        {
          options: [
            { code: 'g.isDone()', says: 'Then the first dry shirt says no.' },
            { code: '!g.isDone()', right: true, says: '' },
            { code: 'garments.isEmpty()', says: 'Look at this one piece, `g`.' },
          ],
          means: 'The first wet one ends the search.',
        },
        {
          options: [
            {
              code: 'true',
              says: 'Nearly always right. But an order with nothing in it? Think of the edge.',
            },
            { code: '!garments.isEmpty()', right: true, says: '' },
            { code: 'false', says: 'Then no order is ever ready.' },
          ],
          means: 'All are done, and there is at least one. The empty list is the case that people forget.',
        },
      ],
      done: 'Nothing is stored, so nothing can be out of date.',
    },
    {
      type: 'write',
      title: 'What does she pay?',
      lead: 'Each garment has `pricePaid`. The loop calls it `g`. Write the line inside.',
      before: 'int total() {\n  int sum = 0;\n  for (Garment g : garments)',
      after: '  return sum;\n}',
      indent: '    ',
      accept: [/^sum(\+=|=sum\+)g\.pricePaid;$/],
      slips: [
        { test: /today|priceList/i, says: 'That is the price of today. She came yesterday.' },
        { test: /^sum=g\./, says: 'Only the last piece is left.' },
        { test: /^sum\+=pricePaid/, says: 'Whose? The loop calls it `g`.' },
        { test: /pricePaid$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'You did this with the bill in the bookshop.',
      answer: 'sum += g.pricePaid;',
      means: 'Copied on the day, added up when somebody asks.',
      play: glad('asha', 'As you said'),
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Now you, without a text to read',
      lead: 'Two or three sentences: what is a class of its own here, why, and what does it cost you?',
      good: 'I track each garment and not the bag, because one shirt can be late or lost. Each garment keeps its step and the price agreed that day, and the order works out if it is ready. The cost is a tag on each piece, and a loop each time somebody asks.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A photo shop prints pictures',
    lead: 'Asha sends thirty pictures in one order. Some are printed twice, some are too dark.',
    cards: [
      { id: 'Order', name: 'PrintOrder', note: 'one for each visit' },
      { id: 'Print', name: 'PrintLine', note: 'one for each picture in it' },
    ],
    facts: [
      put(
        'copies',
        'how many copies',
        'Print',
        'Two of the beach, one of the dog.',
        {
          Order: fail(0, 'Thirty dogs, twice.', 'One number for all pictures.', upset('asha', 'Only the beach twice!')), // prettier-ignore
          aside: fail(0, 'One of each.', 'Nobody wrote down how many.', upset('asha', 'The beach twice!')),
        },
        one('Two of one, one of another.', ['A number for each picture', 'Two numbers.'], ['A number for the order', '2 or 1?']), // prettier-ignore
      ),
      put(
        'bad',
        'too dark, print it again',
        'Print',
        'One of thirty is too dark.',
        {
          Order: fail(1, 'All thirty were printed again.', 'One yes-or-no for the whole order.', upset('owner', 'All of them?')), // prettier-ignore
          aside: fail(1, 'She got the dark one.', 'Somebody saw it, and nobody wrote it down.', upset('asha', 'Who is that?')), // prettier-ignore
        },
        one(
          'One of thirty is bad.',
          ['Mark that one', 'One new print.'],
          ['Mark the order', 'Thirty new prints.'],
        ),
      ),
      put(
        'total',
        'number of prints in all',
        NOBODY.id,
        'Can you work it out?',
        {
          Order: fail(2, 'It says 31, and there are 32.', 'She changed one line, and the saved number stayed.', upset('asha', 'Count again')), // prettier-ignore
          Print: fail(2, 'Every line knows a total, and three are old.', 'It is about the whole order, and can be added up.', upset('asha', 'Count again')), // prettier-ignore
        },
        one('2 + 1 + 1. She changes the 2 to a 3.', ['Add it up when asked', '5, always right.'], ['Read the saved number', 'Still 4.']), // prettier-ignore
      ),
    ],
    waves: [
      { name: 'Two of one, one of another', play: glad('asha', 'Two beaches, one dog') },
      { name: 'One is too dark', play: glad('owner', 'Just this one again') },
      { name: 'She changes the order', play: glad('asha', 'The number is right') },
    ],
    passed: 'What can be added up is not stored.',
    say: SAY,
  },
};
