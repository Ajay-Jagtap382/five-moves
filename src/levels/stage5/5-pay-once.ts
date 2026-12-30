import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { inTurn, onMap, phones, scene, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Follow', claim: 'Tap, server, bank, answer.' },
  { move: 'Break', claim: 'The answer gets lost, and the phone tries again.' },
  {
    move: 'Place',
    claim: 'One key for each payment, kept with the order.',
    reason: 'The database refuses a second row with that key, so two tries at once can’t both start.',
  },
  {
    move: 'Explain',
    claim: 'The same key on each try,',
    reason: 'because replies get lost. The cost is storing the keys for a day or more.',
  },
];
const BANK = { bank: 'Bank' };
const paysTwice = inTurn(trip('s1', 'bank'), trip('s1', 'bank'), phones('−₹1000', 'Shoe'));

const design = onMap(
  {
    title: 'Pay once, whatever happens',
    lead: 'A shoe costs ₹500. For 100 payments the reply gets lost, and each phone tries again. Money must be taken 100 times, not 200.',
    setup: phones('Pay ₹500', 'Shoe'),
    facts: [
      decide(
        'key',
        'What does the phone send along?',
        [
          ['none', 'Nothing special'],
          ['new', 'A new key on each try'],
          ['same', 'The same key on each try, kept with the order'],
          ['ask', 'Nothing. But the server asks the bank about this order before each try'],
        ],
        'same',
        'The second request looks exactly like the first. How can the server know that it is the same payment?',
        {
          none: fail(0, '200 times ₹500 for 100 shoes.', 'The server saw two requests, and did what they said. It couldn’t know that the second was only a repeat.', upset('asha', '₹1,000 for one shoe?!', paysTwice)), // prettier-ignore
          new: fail(0, '200 times ₹500 again.', 'Two keys say: these are two payments. The key must name the payment, not the try.', upset('asha', '₹1,000 for one shoe?!', paysTwice)), // prettier-ignore
        },
        tiny(
          'You order a pizza, the line breaks, you call again.',
          ['“It’s about order 7”', '“Yes, it’s in the oven.”'],
          ['“One pizza, please”', 'Now two are in the oven.'],
        ),
        ['ask'],
      ),
      decide(
        'save',
        'The server gets key K1. What does it do first?',
        [
          ['look', 'Look if K1 is there. If not, ask the bank, then save K1'],
          ['first', 'Save K1 as “started”. The table allows each key only once. Then ask the bank'],
        ],
        'first',
        'Two tries arrive in the same second. What do both of them see?',
        {
          look: fail(1, 'Two tries came together. Both looked, both saw nothing, both paid.', 'It is seat 14 again: looking and writing are two steps, and somebody slips in between.', upset('asha', '₹1,000?!', paysTwice)), // prettier-ignore
        },
        tiny(
          'One towel, one free chair at the pool.',
          ['Put the towel down, then get your drink', 'It’s yours.'],
          ['See that it’s free, get your drink, come back', 'Somebody sits there.'],
        ),
      ),
      decide(
        'closed',
        'She closes the app and opens it again. Which key now?',
        [
          ['order', 'The one that is saved with her order'],
          ['fresh', 'A new one, it is a new page'],
        ],
        'order',
        'Is it another payment, or the same one?',
        {
          fresh: fail(2, 'She paid twice, five minutes apart.', 'The page is new, the payment isn’t. So the key lives with the order on the server, not in the page.', upset('asha', 'But I only came back to look!', paysTwice)), // prettier-ignore
        },
        tiny(
          'You leave the doctor’s waiting room and come back. Your number?',
          ['Still 12', 'You are the same patient.'],
          ['A new one', 'Now you are in line twice.'],
        ),
      ),
    ],
    waves: [
      { name: 'The reply gets lost', play: glad('asha', '₹500, once', inTurn(trip('s1', 'bank'), trip('s1', 'db'))) }, // prettier-ignore
      { name: 'Two tries at the same moment', play: glad('asha', 'Still ₹500') },
      { name: 'She closes the app and comes back', play: glad('asha', '“Already paid.” Good') },
    ],
    passed: '100 payments, 100 times money. The key makes a repeat harmless.',
    others: [
      {
        name: 'Also right: ask the bank first',
        text: '“Has order 81 been paid?” It works if the bank can answer that, and it is one more trip on each payment. Two tries in the same second still need the key, or one row for each order.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'The bank said no',
        lead: 'Her card is empty. The bank answered clearly: no. Now she wants to pay with another card.',
        facts: [
          decide(
            'key',
            'Same key, or a new one?',
            [
              ['same', 'The same, it is the same order'],
              ['new', 'A new one'],
            ],
            'new',
            'What does the server answer if it finds K1 with the result “no”?',
            {
              same: fail(0, 'The server answered “no” in a hundredth of a second, whatever card she took.', 'It found the key and gave her the saved result. That payment is over. A new card is a new payment.', upset('asha', 'But this card is fine!')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'She takes another card', play: glad('asha', 'Paid', trip('s1', 'bank')) }],
        passed: 'New key only after a clear no. If the answer is unknown, never.',
        say: SAY,
      },
      () => BANK,
    ),
  },
  () => BANK,
);

export const payOnce: Level = {
  id: '5.5',
  title: 'Pay once',
  place: 'net2',
  minutes: 35,
  fresh: 'Trying again, and one key for one payment',
  steps: [
    {
      type: 'read',
      title: 'One shoe, two times ₹500',
      text: [
        'Asha pays. The bank takes the money. Then her train goes into a tunnel, and the answer never reaches her phone. The phone does what all good phones do: it tries again.',
        'Trying again is called a **retry**. It is right for reading. For paying it can be very expensive.',
      ],
      setup: scene(BANK, upset('asha', 'I paid twice!', paysTwice)),
      next: 'Where exactly?',
    },
    {
      type: 'pick',
      move: 'Follow',
      title: 'The phone got no answer. What does it know?',
      lead: 'Three things may have happened: the request got lost, the bank failed, or the answer got lost.',
      options: [
        {
          label: 'It can’t tell which one it was',
          right: true,
          says: 'Exactly. “No answer” is not “no”. In every interview about payments, this is the sentence to say first.',
        },
        { label: 'The payment failed', says: 'Perhaps. Perhaps not. Asha’s ₹500 were gone already.' },
        {
          label: 'The payment went through',
          says: 'If the request never arrived, she gets a shoe for free.',
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'write',
      title: 'Make a second K1 impossible',
      lead: 'The table `payments` has a column for the key. One word after the type says: each value may exist only once. Write the line for the column `pay_key`, it is a `TEXT`.',
      before: 'CREATE TABLE payments (\n  id INT PRIMARY KEY,',
      after: '  state TEXT\n);',
      indent: '  ',
      accept: [
        /^pay_key TEXT UNIQUE,$/i,
        /^pay_key TEXT NOT NULL UNIQUE,$/i,
        /^pay_key TEXT UNIQUE NOT NULL,$/i,
      ],
      slips: [
        {
          test: /^pay_key TEXT,?$/i,
          says: 'That is the column. Now the word that allows each value only once.',
        },
        { test: /^pay_key UNIQUE/i, says: 'First the type, `TEXT`, then the word.' },
        { test: /PRIMARY/i, says: 'There can be only one primary key, and `id` has it. Another word does the same for any column.' }, // prettier-ignore
        { test: /unique[;]?$/i, says: 'Nearly. More columns follow, so the line ends with a `,`.' },
      ],
      hint: 'The word is the English one for “there is only one like it”.',
      answer: 'pay_key TEXT UNIQUE,',
      means: 'Now the database itself refuses the second one. No code of yours can forget it, on no server.',
    },
    {
      type: 'pick',
      move: 'Break',
      title: 'They push: “Your server crashes after the bank said yes”',
      lead: 'In the table stands: K1, “started”. For a minute nothing happens.',
      options: [
        {
          label: 'A job looks for old “started” rows, and asks the bank what happened to K1',
          right: true,
          says: 'Yes. That works because you sent K1 to the bank, too. The bank says “paid”, and the job finishes the row.',
        },
        { label: 'Start the payment again', says: 'With the same key that would be fine at the bank. But a new one would pay twice. First ask.' }, // prettier-ignore
        {
          label: 'Mark it as failed',
          says: 'The money is gone, and she has no shoe. Now she writes a letter.',
        },
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Explain it to somebody who can’t code',
      lead: 'Your aunt asks: “How does the shop know that I didn’t want two shoes?” Three sentences.',
      good: 'Each payment has a number, like a ticket at the bakery. If your phone gets no answer, it asks again with the same number. The shop sees the number, knows it has done this one already, and only repeats the answer.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'The screen froze at the food order',
      lead: 'He tapped “Order”, the screen froze, he tapped again. An hour later the coupon question comes: each person may use a coupon once.',
      facts: [
        decide(
          'order',
          'How does the kitchen know that it is one order?',
          [
            ['key', 'The app made a number when he opened the basket, and sends it on each tap'],
            ['time', 'Two orders within ten seconds are one'],
          ],
          'key',
          'Can two people in one house order the same dish in the same ten seconds?',
          {
            time: fail(0, 'Two brothers ordered the same thing. One got nothing.', 'Time is a guess, a number is a fact.', upset('ravi', 'And mine?')), // prettier-ignore
          },
          tiny(
            'Two boys, same jacket, same school. One or two?',
            ['Ask for their names', 'Now you know.'],
            ['Same jacket, so it’s one', 'Is it?'],
          ),
        ),
        decide(
          'coupon',
          'How do you allow each coupon once for each person?',
          [
            ['row', 'One row for coupon and person, and the table allows it only once'],
            ['count', 'Read how often it was used. If 0, allow it'],
          ],
          'row',
          'He taps twice, very quickly.',
          {
            count: fail(1, 'He used it twice.', 'Both taps read 0. Let the table refuse the second row.', upset('asha', 'That’s not fair!')), // prettier-ignore
          },
          tiny(
            'A guest list at the door.',
            ['Cross the name out, then let him in', 'Once.'],
            ['Look at the list, let him in, cross it out later', 'His brother came with the same name.'],
          ),
        ),
      ],
      waves: [
        { name: 'He taps twice', play: glad('ravi', 'One meal') },
        { name: 'The coupon, twice', play: glad('asha', 'Once each. Fair') },
      ],
      passed:
        'Name the thing, and let the table refuse the second one. It works for payments, meals and coupons.',
      say: SAY,
    },
    () => ({}),
  ),
};
