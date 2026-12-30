import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';
import { flood, onMap, phones, inTurn, trip } from './map';

const freeze = async (s: Stage) => {
  s.text('pa', '…');
  s.bump('asha');
  await s.wait(900);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'What does each screen show? A list, one product, an order.' },
  { move: 'Follow', claim: 'Open the list, open one product, buy.' },
  { move: 'Place', claim: 'One request for each need. Reading is GET, creating is POST.' },
  {
    move: 'Break',
    claim: 'A million products, so lists come in pages. If the server fails, it says 500 and never 200.',
  },
  {
    move: 'Explain',
    claim: 'Small requests,',
    reason: 'because phones and networks are slow. The cost is more trips.',
  },
];

const design: Design = onMap(
  {
    title: 'The menu of the shop',
    lead: 'What can a phone ask for, and what does it hear back?',
    facts: [
      decide(
        'list',
        'The screen shows ten shoes. The phone asks for …',
        [
          ['all', '`GET /products`, all of them'],
          ['page', '`GET /products?page=2`, twenty at a time'],
          ['each', 'ten times one product'],
        ],
        'page',
        'The phone shows ten shoes. How many did it ask for?',
        {
          all: fail(0, 'A million products, and the phone is hot.', 'One screen needs ten. You sent all, about 1 GB.', upset('asha', 'It’s frozen', freeze)), // prettier-ignore
          each: fail(0, 'Ten trips for one screen.', 'Each trip costs time. On a slow network the shoes come one by one.', upset('asha', 'Still coming …', freeze)), // prettier-ignore
        },
        tiny(
          'You read a book of a thousand pages.',
          ['Page by page', 'You carry one.'],
          ['All pages at once', 'On your lap?'],
        ),
      ),
      decide(
        'fail',
        'The database is down, and her order isn’t saved. The server answers …',
        [
          ['200', '200, with the text “sorry”'],
          ['500', '500: our mistake'],
          ['404', '404: not found'],
        ],
        '500',
        'The phone reads the number, not the text. What will it show her?',
        {
          200: fail(1, 'She sees “Thank you!”, and no shoe will come.', '200 means: all is well. The phone believes it.', upset('asha', 'I bought it?', phones('✓', 'Shoe'))), // prettier-ignore
          404: fail(1, 'The phone says “no such page”, and she thinks the shop has closed.', '404 means: what you asked for doesn’t exist. But it was our mistake.', upset('asha', 'Closed?')), // prettier-ignore
        },
        tiny(
          'The kitchen is on fire. She ordered soup.',
          ['“We can’t cook now”', 'She understands.'],
          ['“Your soup is ready!”', 'She waits for ever.'],
        ),
      ),
      decide(
        'buy',
        'She buys. The request is …',
        [
          ['get', '`GET /buy?product=42`'],
          ['post', '`POST /orders`'],
        ],
        'post',
        'Phones and browsers repeat a GET whenever they like. Is that fine here?',
        {
          get: fail(2, 'She went back one page, and bought it again.', 'A GET only reads. So everything on the way may repeat it, or load it early.', upset('ravi', 'Three parcels?')), // prettier-ignore
        },
        tiny(
          'Which one may somebody do twice by mistake?',
          ['Look at the price', 'Nothing happens.'],
          ['Pay', 'That hurts.'],
        ),
      ),
    ],
    waves: [
      { name: 'A list of a million', play: inTurn(trip('s1', 'db'), glad('asha', 'Quick')) },
      { name: 'The database is down', play: inTurn(flood('xdb', 'db', 's1', 'db'), glad('asha', 'OK, I’ll try later')) }, // prettier-ignore
      { name: 'She goes back one page', play: glad('ravi', 'One order') },
    ],
    passed: 'Pages for lists, honest numbers for answers, and POST for what changes something.',
    say: SAY,
    again: onMap(
      {
        title: 'A weather app',
        lead: 'It shows the weather of one city. The weather station sends new numbers every ten minutes.',
        facts: [
          decide(
            'often',
            'She opens the app five times in a minute.',
            [
              ['keep', 'The phone keeps the answer for ten minutes'],
              ['ask', 'It asks each time'],
            ],
            'keep',
            'When does the answer change?',
            {
              ask: fail(0, 'Five trips, five times the same number.', 'The answer can’t be new before ten minutes. The server may say: “good for ten minutes”.', upset('asha', 'My battery')), // prettier-ignore
            },
          ),
          decide(
            'typo',
            'She types “Pnue”.',
            [
              ['404', '404: no such city'],
              ['500', '500: our mistake'],
            ],
            '404',
            'Whose mistake is it?',
            {
              500: fail(1, 'The night guard was called, for a typo.', '500 means that something is broken here. Nothing is.', upset('ravi', 'It’s two in the night!')), // prettier-ignore
            },
          ),
        ],
        waves: [
          { name: 'She looks again and again', play: glad('asha', '28 degrees', phones('28°')) },
          { name: 'A typo', play: glad('asha', 'Ah, Pune') },
        ],
        passed: 'An answer may say how long it is good. And the number tells whose mistake it was.',
        say: SAY,
      },
      () => ({}),
    ),
  },
  () => ({}),
);

export const requests: Level = {
  id: '4.2',
  title: 'The menu of requests',
  place: 'net',
  minutes: 30,
  fresh: 'An API: what a phone may ask for',
  steps: [
    {
      type: 'read',
      title: 'A request is a method for a phone',
      text: [
        'You know this: a class has methods, and others may call them. A server has **requests**. The list of all of them is its **API**.',
        'Two words are enough to start. **GET** reads and changes nothing. **POST** makes something new.',
      ],
      code: 'getProduct(42)      GET  /products/42\ncreateOrder(…)      POST /orders',
      setup: trip('s1'),
    },
    {
      type: 'read',
      title: 'Each answer has a number',
      text: [
        '**200** here it is. **201** I made it. **400** your request is wrong. **404** that doesn’t exist. **500** something broke on our side.',
        'The first digit is enough: 2 is fine, 4 is your mistake, 5 is ours.',
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'She opens shoe 42',
          question: 'What does the phone send?',
          options: [
            { label: '`GET /products/42`', right: true },
            { label: '`POST /products/42`', says: 'She only looks. Nothing new is made.' },
            { label: '`GET /products`', says: 'That is all of them. She wants one.' },
          ],
          play: trip('s1', 'db'),
        },
        {
          title: 'Shoe 999 doesn’t exist',
          question: 'What comes back?',
          options: [
            { label: '404', right: true },
            { label: '500', says: 'Nothing is broken. There is just no such shoe.' },
            { label: '200 with an empty page', says: 'The phone would think that all is well.' },
          ],
        },
        {
          title: 'She buys it',
          question: 'And now?',
          options: [
            { label: '`POST /orders`, and 201 comes back', right: true },
            { label: '`GET /orders`', says: 'That shows her orders. It makes none.' },
          ],
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'Write the menu',
      lead: 'Reviews of a shoe. One request to read them, one to write one.',
      code: '[[0]]\n// 200, twenty reviews\n\n[[1]]\n// 201, or 400 if the text is empty',
      gaps: [
        {
          options: [
            { code: 'GET /products/42/reviews?page=1', right: true, says: '' },
            { code: 'GET /reviews', says: 'Of all shoes in the shop?' },
            { code: 'POST /products/42/reviews', says: 'That makes one. Here somebody reads.' },
          ],
          means: 'Read it from left to right: products, number 42, its reviews, first page.',
        },
        {
          options: [
            { code: 'GET /products/42/addReview', says: 'It changes something, so it is no GET.' },
            { code: 'POST /products/42/reviews', right: true, says: '' },
            { code: 'POST /products', says: 'That makes a new shoe.' },
          ],
          means: 'The same address, another word in front. GET reads the list, POST adds to it.',
        },
      ],
      done: 'Names for things, and the verb in front. This style is called **REST**.',
    },
    {
      type: 'pick',
      title: 'They push: “Page 2 changes while I read it”',
      lead: 'New shoes come in at the top. She goes to page 2, and sees five shoes again.',
      options: [
        {
          label: 'Ask for “twenty after shoe 812”',
          right: true,
          says: 'Yes. Then it doesn’t matter what came in at the top. It is called a **cursor**.',
        },
        { label: 'Lock the shop while she reads', says: 'For how long? She is on the bus.' },
        { label: 'Send all', says: 'You know how that ended.' },
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'An app for bus tickets',
      lead: 'People look for buses, and buy a ticket.',
      facts: [
        decide(
          'wrong',
          'Somebody asks for a bus on 31 February.',
          [
            ['400', '400: there is no such day'],
            ['200', '200, and an empty list'],
          ],
          '400',
          'What should the phone tell them?',
          {
            200: fail(0, '“No buses on this day”, says the phone. They book a taxi.', 'It was a typo, and nobody said so.', upset('ravi', 'No bus at all?')), // prettier-ignore
          },
          tiny(
            '“One coffee with minus two sugars.”',
            ['“That’s not possible”', 'They laugh and say it again.'],
            ['“We have no coffee”', 'They leave.'],
          ),
        ),
        decide(
          'old',
          'You change an answer. Old apps are still on many phones.',
          [
            ['add', 'Only add new fields, and keep the old ones'],
            ['rename', 'Rename `price` to `cost`'],
          ],
          'add',
          'What does an old app look for?',
          {
            rename: fail(1, 'Half of the phones show ₹0.', 'They look for `price`, and it isn’t there any more. You can’t update other people’s phones.', upset('asha', 'Free?', phones('₹0'))), // prettier-ignore
          },
          tiny(
            'You move to a new flat.',
            ['Leave a note at the old door', 'Letters still find you.'],
            ['Tell nobody', 'Silence.'],
          ),
        ),
      ],
      waves: [
        { name: '31 February', play: glad('ravi', 'Oh, March!') },
        { name: 'An old app', play: glad('asha', 'Works as before') },
      ],
      passed: 'Honest answers, and old phones still understand you.',
      say: SAY,
    },
    () => ({}),
  ),
};
