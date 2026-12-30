import type { Design, Level } from '../../engine/types';
import { fail, glad, teaIsCalled, threeForOneCup, upset } from '../plays';

const CARDS = [
  { id: 'Order', name: 'Order', note: 'one for each order' },
  { id: 'MenuItem', name: 'MenuItem', note: 'one for each dish' },
  { id: 'Customer', name: 'Customer', note: 'one for each person' },
];

const secondOrderLost = fail(
  1,
  'Asha’s first order is gone.',
  'Her card has room for one order. The second one wrote over the first.',
  upset('asha', 'Where is my first tea?', async (s) => {
    s.say('asha', 'One more tea');
    await s.wait(1000);
    s.hide('hc');
  }),
);

const priceGoesUp = glad('asha', '₹12, all right', async (s) => {
  s.text('pr', '₹12');
  s.say('maker', 'It costs more now');
  await s.wait(1100);
});

const FACTS: Design['facts'] = [
  {
    id: 'item',
    label: 'what she wants',
    good: 'Order',
    wrong: {
      MenuItem: fail(
        0,
        'Asha got a coffee.',
        'The menu can’t know what Asha picked. That belongs to her order.',
        upset('asha', 'I asked for tea', teaIsCalled()),
      ),
      Customer: secondOrderLost,
    },
    hint: 'Three people order. How many “what she wants” are there?',
    smaller: {
      story: 'Asha wants tea, Imran wants coffee. Where do you write that down?',
      options: [
        {
          label: 'Order',
          note: 'Asha has one, Imran has one',
          right: true,
          says: 'Two orders, two wishes. Now look at your big board.',
        },
        {
          label: 'MenuItem',
          note: 'one for tea, one for coffee',
          says: 'The menu lists what there is. It doesn’t know who picked what.',
        },
      ],
    },
  },
  {
    id: 'token',
    label: 'token number',
    good: 'Order',
    wrong: {
      MenuItem: fail(
        0,
        'Three people hold the same number.',
        'One dish, one token. So everyone who ordered tea got number 7.',
        threeForOneCup('Token 7!'),
      ),
      Customer: secondOrderLost,
    },
    hint: 'Three people wait. How many numbers must there be?',
    smaller: {
      story: 'Asha and Imran both order tea. Where does the number go?',
      options: [
        {
          label: 'Order',
          note: 'Asha has one, Imran has one',
          right: true,
          says: 'Two orders, two numbers.',
        },
        {
          label: 'MenuItem',
          note: 'there is one tea on the menu',
          says: 'One number for tea, and two people hold it.',
        },
      ],
    },
  },
  {
    id: 'ready',
    label: 'is it ready?',
    good: 'Order',
    wrong: {
      MenuItem: fail(
        0,
        'Three people came for one cup.',
        'The menu has only one “tea”. When it says ready, it is ready for everybody.',
        threeForOneCup('Tea is ready!'),
      ),
      Customer: secondOrderLost,
    },
    hint: 'Three people wait for a cup. How many “is it ready?” are there?',
    smaller: {
      story: 'Asha’s cup is on the counter. Imran’s tea is still on the stove. Where does “is it ready?” go?',
      options: [
        {
          label: 'Order',
          note: 'Asha has one, Imran has one',
          right: true,
          says: 'Hers says yes, his says no. That is what we need.',
        },
        {
          label: 'MenuItem',
          note: 'there is one tea on the menu',
          says: 'Then “tea” is ready, and Imran comes for a cup that isn’t there.',
        },
      ],
    },
  },
  {
    id: 'price',
    label: 'today’s price',
    good: 'MenuItem',
    wrong: {
      Order: fail(
        2,
        'Every new order must be told the price.',
        'Nobody keeps today’s price. An order may keep the price that was paid. You meet that in the bookshop.',
        upset('asha', 'What does tea cost now?', async (s) => {
          s.text('pr', '?');
          await s.wait(700);
        }),
      ),
      Customer: fail(
        2,
        'Three people, three prices.',
        'The price is about the dish, not about who drinks it.',
        upset('meena', 'Why is mine dearer?'),
      ),
    },
    hint: 'The price changes once. How many cards must you edit?',
    smaller: {
      story: 'Tea goes from ₹10 to ₹12. Ten people have ordered. Where is the price?',
      options: [
        {
          label: 'MenuItem',
          note: 'there is one tea on the menu',
          right: true,
          says: 'One edit, and everybody pays the new price.',
        },
        {
          label: 'Order',
          note: 'ten people, ten orders',
          says: 'Ten places to change, and the next order still has to ask.',
        },
      ],
    },
  },
];

const WAVES: Design['waves'] = [
  { name: 'The tea is called', play: teaIsCalled() },
  {
    name: 'Asha orders again',
    play: glad('asha', 'Now I have 12 too', async (s) => {
      s.say('asha', 'One more tea');
      await s.wait(900);
      s.text('tn', '12');
    }),
  },
  { name: 'The price goes up', play: priceGoesUp },
];

const showTokens: Design['setup'] = (s) => s.show('tok');

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Can one person order twice? You said yes.' },
  { move: 'Follow', claim: 'She orders, gets a token, the tea is made, she pays.' },
  { move: 'Place', claim: 'Order keeps “ready”,', reason: 'because there is one for each order.' },
  {
    move: 'Break',
    claim: 'If the price goes up, I change one place,',
    reason: 'because each dish has one price.',
  },
  { move: 'Explain', claim: 'I chose Order. The cost is', reason: 'one more object for every order.' },
];

const coffeeCart: Design = {
  title: 'A coffee cart, with two new facts',
  lead: 'The same idea next door. Cups come in two sizes, and there is a special each day.',
  place: 'coffee',
  cards: CARDS,
  setup: showTokens,
  waves: WAVES.map((w, i) => (i === 0 ? { name: 'A coffee is called', play: teaIsCalled() } : w)),
  facts: [
    ...FACTS,
    {
      id: 'size',
      label: 'which cup size',
      good: 'Order',
      wrong: {
        MenuItem: fail(
          0,
          'Everyone got a small cup.',
          'The menu knows which sizes exist. Which one she wants belongs to her order.',
          upset('asha', 'I said large', teaIsCalled()),
        ),
        Customer: secondOrderLost,
      },
      hint: 'Two people want coffee, one large and one small. Can the menu know that?',
      smaller: { story: '', options: [] },
    },
    {
      id: 'special',
      label: 'today’s special',
      good: 'MenuItem',
      wrong: {
        Order: fail(
          2,
          'Each order says another special.',
          'The cart has one special today, so it isn’t one for each order.',
          upset('meena', 'Which special is it?'),
        ),
        Customer: fail(
          2,
          'She brings her own special.',
          'The special is about the dishes, not about who drinks them.',
          upset('meena', 'Which special is it?'),
        ),
      },
      hint: 'The special changes each morning. How many cards must change?',
      smaller: { story: '', options: [] },
    },
  ],
  passed:
    'The size is one for each order, and the special is one for the cart. You decided two things that no answer had told you.',
  say: SAY,
};

const design: Design = {
  title: 'Who keeps each fact?',
  lead: 'Tap a fact, then tap a card.',
  cards: CARDS,
  facts: FACTS,
  waves: WAVES,
  setup: showTokens,
  passed: 'Two classes are enough. Nothing in this problem is about the person, so Customer stays empty.',
  others: [
    {
      name: 'Another design that holds: a Token class',
      text: 'Order keeps what she wants, **Token** keeps the number and “is it ready?”. One more class to read. It pays off when one order is made at two counters.',
    },
  ],
  say: SAY,
  again: coffeeCart,
};

export const teaStall: Level = {
  id: '1.1',
  title: 'Tea stall',
  place: 'tea',
  minutes: 15,
  fresh: 'Class and object',
  steps: [
    {
      type: 'read',
      title: '“Orders get mixed up. Help!”',
      text: [
        'You know variables and functions. Here you find out which facts belong together.',
        'You will make five moves: ask, follow, place, break, explain. They work for every design question, also the hard ones.',
      ],
      next: 'Talk to the owner',
      setup: (s) => s.say('maker', 'Orders get mixed up!'),
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Ask the owner two things',
      lead: 'A good question is one whose answer changes your design.',
      pick: 2,
      questions: [
        { ask: 'Can one person order twice?', answer: 'Yes, often.', useful: true },
        { ask: 'Does the tea price change?', answer: 'Yes, every few weeks.', useful: true },
        { ask: 'What colour is the roof?', answer: 'Red and white.', useful: false },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Asha orders',
          question: 'What must the stall write down?',
          options: [
            { label: 'what she wants', right: true },
            { label: 'her age', says: 'Her tea is the same at any age.' },
            { label: 'the time', says: 'Useful for a report. Not needed to make this tea.' },
          ],
        },
        {
          title: 'She waits with the others',
          question: 'How will we know which cup is hers?',
          options: [
            { label: 'a token number', right: true },
            { label: 'her shirt colour', says: 'Two people can wear green.' },
            { label: 'her place in line', says: 'She steps aside, and the line moves.' },
          ],
          play: (s) => s.show('tok'),
        },
        {
          title: 'The tea maker finishes',
          question: 'What has changed now?',
          options: [
            { label: 'is it ready?', right: true },
            { label: 'how much milk is left', says: 'That matters to the kitchen, not to Asha’s order.' },
            { label: 'the menu', says: 'The menu is the same before and after her tea.' },
          ],
          play: (s) => {
            s.pose('maker', 'reach');
            s.show('cup');
          },
        },
        {
          title: 'She pays',
          question: 'What do we need for the bill?',
          options: [
            { label: 'today’s price', right: true },
            { label: 'her phone number', says: 'A bill can be paid without it.' },
            { label: 'how long she waited', says: 'The price doesn’t depend on it.' },
          ],
          play: (s) => s.move('asha', 0.95, -1.55),
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'What you built has a name',
      text: [
        'A **class** is the plan for one kind of thing: what it knows, and what it can do. Order is a class.',
        'An **object** is one real thing made from that plan. Asha’s order is an object, and Imran’s order is another.',
      ],
      next: 'See it in Java',
    },
    {
      type: 'code',
      title: 'Your design in Java',
      lead: 'Each fact needs a type. A function inside a class is called a **method**.',
      code: 'class Order {\n  int token;\n  String item;\n  [[0]] isReady = false;\n\n  void markReady() {\n    [[1]]\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'boolean', right: true, says: '' },
            { code: 'int', says: 'A number? We only need yes or no.' },
            { code: 'String', says: 'Text can say “yes”, “Yes” or “maybe”. We need only two answers.' },
          ],
          means:
            '`boolean` is Java’s yes or no. In TypeScript you write the type after the name, in Java before it.',
        },
        {
          options: [
            { code: 'isReady = true;', right: true, says: '' },
            { code: 'isReady == true;', says: 'Two signs ask a question. One sign gives a value.' },
            { code: 'return isReady;', says: 'This tells someone the answer. It doesn’t change it.' },
          ],
          means: 'One `=` puts a value in. `void` means that the method gives nothing back.',
        },
      ],
      done: 'This is a whole Java class, and you chose every fact in it.',
    },
    {
      type: 'write',
      title: 'Two orders, one plan',
      lead: 'Asha’s tea is ready and Imran’s isn’t. Write the line that says so.',
      before: 'Order asha = new Order();\nOrder imran = new Order();',
      after: '',
      indent: '',
      accept: [/^asha\.markReady\(\);$/, /^asha\.isReady=true;$/],
      slips: [
        { test: /^asha\.markReady\(\)$/, says: 'Nearly. Java wants a `;` at the end of a line.' },
        { test: /^imran\./, says: 'That is Imran’s cup. His tea is still on the stove.' },
        { test: /^markReady/, says: 'Whose order is ready? Say the object first, then a dot.' },
        { test: /^Order\./, says: '`Order` is the plan. Which real order do you mean?' },
        {
          test: /markready|markReady$/i,
          says: 'Look at the name of the method, big and small letters, and call it with `()`.',
        },
      ],
      hint: 'First the object, then a dot, then the method with `()`, then `;`.',
      answer: 'asha.markReady();',
      means:
        '`asha` is the object, the dot says “this one’s”, and `markReady()` does the work. Only Asha’s cup changes.',
      play: async (s) => {
        s.show('cup', 'tok');
        s.say('asha', 'Mine is ready');
        s.pose('asha', 'happy');
        await s.wait(1200);
      },
    },
    {
      type: 'pick',
      move: 'Explain',
      title: 'Why is “is it ready?” on Order?',
      lead: 'In an interview the reason counts more than the class. Pick the one you would say.',
      options: [
        {
          label: 'Because each cup belongs to one order. The cost is one more object for every order.',
          right: true,
          says: 'A choice, a reason from this story, and a cost. That is the whole trick.',
        },
        {
          label: 'Because a class should hold as many facts as it can.',
          says: 'That isn’t a reason from this story. And MenuItem would hold them too.',
        },
        {
          label: 'Because it is best practice to have an Order class.',
          says: 'An interviewer asks next: “Why is it best here?”',
        },
      ],
    },
    { type: 'say', move: 'Explain', title: 'Say it', lines: SAY.slice(2) },
  ],
  twin: {
    title: 'A juice bar with numbered cups',
    lead: 'Each cup may be filled again once, for free. The bar changes that offer now and then.',
    place: 'coffee',
    cards: [
      { id: 'Order', name: 'Order', note: 'one for each order' },
      { id: 'MenuItem', name: 'MenuItem', note: 'one for each juice' },
    ],
    setup: showTokens,
    facts: [
      {
        id: 'ready',
        label: 'is it ready?',
        good: 'Order',
        wrong: {
          MenuItem: fail(
            0,
            'Three people came for one cup.',
            'One juice on the menu, so “ready” is for everybody.',
            threeForOneCup('Juice is ready!'),
          ),
        },
        hint: 'How many cups wait, and how many juices are on the menu?',
        smaller: {
          story: 'Two people wait for the same juice. One is done.',
          options: [
            { label: 'Order', note: 'two of them', right: true, says: 'One says yes, one says no.' },
            { label: 'MenuItem', note: 'one of them', says: 'It can’t say yes and no.' },
          ],
        },
      },
      {
        id: 'used',
        label: 'refill used?',
        good: 'Order',
        wrong: {
          MenuItem: fail(
            1,
            'After the first refill, nobody gets one.',
            'One person’s refill was written on the menu, for everybody.',
            upset('meena', 'But I had no refill yet'),
          ),
        },
        hint: 'Asha took her refill. Has Meena taken hers?',
        smaller: {
          story: 'Asha used her refill. Meena didn’t.',
          options: [
            {
              label: 'Order',
              note: 'one for each of them',
              right: true,
              says: 'Hers is used, Meena’s isn’t.',
            },
            { label: 'MenuItem', note: 'one for both', says: 'Then it is used for both.' },
          ],
        },
      },
      {
        id: 'allowed',
        label: 'are refills allowed?',
        good: 'MenuItem',
        wrong: {
          Order: fail(
            2,
            'The offer ended, and old orders still say yes.',
            'The offer is about the juice. It changes once, for everybody.',
            upset('maker', 'Which orders must I change?'),
          ),
        },
        hint: 'The offer ends tonight. How many cards must change?',
        smaller: {
          story: 'Refills are over from tomorrow.',
          options: [
            { label: 'MenuItem', note: 'one edit', right: true, says: 'One place to change.' },
            { label: 'Order', note: 'every order', says: 'You would run after each of them.' },
          ],
        },
      },
    ],
    waves: [
      { name: 'A juice is called', play: teaIsCalled() },
      { name: 'Asha asks for her refill', play: glad('asha', 'Once more, please') },
      { name: 'The offer ends', play: glad('meena', 'No refills today, fine') },
    ],
    passed: '“Used” is about one order. “Allowed” is about the menu. They sound alike and live apart.',
    say: [
      { move: 'Place', claim: 'Order keeps “refill used”,', reason: 'because each person takes their own.' },
      {
        move: 'Explain',
        claim: 'I split used from allowed. The cost is',
        reason: 'looking in two places before I pour.',
      },
    ],
  },
};
