import answer from '../../../java/answers/3-6.java?raw';
import file from '../../../java/3-6.java?raw';
import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';

const clock = (time: string) => async (s: Stage) => {
  s.text('time', time);
  s.bump('clock');
  await s.wait(600);
};
const sell = async (s: Stage) => {
  s.hide('seat');
  s.show('sold');
  await s.wait(500);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How long may someone hold a seat? Five minutes.' },
  { move: 'Follow', claim: 'Free, held, booked, or back to free.' },
  { move: 'Place', claim: 'The hold knows its user and its end.' },
  {
    move: 'Break',
    claim: 'A late payment: I check the hold again, inside the lock, and refund if it ended.',
  },
  {
    move: 'Explain',
    claim: 'Holds end by themselves,',
    reason: 'because people leave. The cost is refunding a late payment.',
  },
];

const design: Design = {
  title: 'Asha holds seat 5',
  lead: 'She has five minutes to pay. Then she closes the app, or the bank is slow, or both.',
  facts: [
    decide(
      'end',
      'How does a hold end?',
      [
        ['button', 'When she presses “cancel”'],
        ['time', 'It keeps an end time, checked when somebody looks'],
        ['never', 'When the film is over'],
      ],
      'time',
      'Asha closes the app. Who frees the seat?',
      {
        button: fail(0, 'A full cinema with forty empty seats.', 'People don’t press cancel. They close the app.', upset('w2', 'It says sold out!', clock('10:06'))), // prettier-ignore
        never: fail(0, 'A full cinema with forty empty seats.', 'She left after a minute, and the seat waited all evening.', upset('w2', 'It says sold out!', clock('10:06'))), // prettier-ignore
      },
      tiny(
        'You keep a dress for a customer.',
        ['A note: “until 6 pm”', 'At 6 it is free again.'],
        ['Until she calls', 'She never calls.'],
      ),
    ),
    decide(
      'late',
      'Her money comes after six minutes. Ravi holds the seat now.',
      [
        ['take', 'She paid, so she gets it'],
        ['check', 'Look at the hold again. It ended: give the money back'],
        ['ignore', 'Do nothing'],
      ],
      'check',
      'What must be true at the moment when the money comes?',
      {
        take: fail(1, 'Ravi was still typing, and his seat is gone.', 'You checked at the start, and not at the end. Six minutes lie between.', upset('w2', 'I was holding it!', sell)), // prettier-ignore
        ignore: fail(1, 'She paid, and has no seat and no money.', 'A late payment is normal. It needs an answer.', upset('w1', 'And my ₹300?')), // prettier-ignore
      },
      tiny(
        'You looked for cars, then read a message for a minute.',
        ['Look again, then cross', 'It has changed.'],
        ['Cross, you have looked', 'Better not.'],
      ),
    ),
    decide(
      'twice',
      'The bank sends “paid” twice, for the same payment.',
      [
        ['refund', 'The seat is booked, so refund the second'],
        ['same', 'Same payment number: say yes again'],
        ['new', 'Book one more seat'],
      ],
      'same',
      'Is it a second payment, or the same message again?',
      {
        refund: fail(2, 'She sits in the cinema, and got her money back.', 'It was one payment and two messages. Keep the number of the payment that bought the seat.', upset('w2', 'For free?')), // prettier-ignore
        new: fail(2, 'She has two seats, and paid for one.', 'It was one payment and two messages.', upset('w1', 'I’m alone')), // prettier-ignore
      },
      tiny('You hear “dinner is ready” twice.', ['One dinner', 'Said twice.'], ['Two dinners', 'Sadly not.']),
    ),
    decide(
      'again',
      'She taps “hold” every four minutes.',
      [
        ['longer', 'Each tap gives five new minutes'],
        ['same', 'Yes, it’s yours, and the end stays'],
      ],
      'same',
      'What could somebody do with a program that taps?',
      {
        longer: fail(3, 'One person holds the best row all day, and pays nothing.', 'Asking again must not add time.', upset('w2', 'Still held?', clock('18:00'))), // prettier-ignore
      },
      tiny(
        'A parking spot, free for 30 minutes.',
        ['30 minutes from the start', 'For everybody.'],
        ['Press the button again for 30 more', 'Free for ever.'],
      ),
    ),
  ],
  waves: [
    { name: 'She closes the app', play: glad('w2', 'Free again. Mine!', clock('10:06')) },
    { name: 'Her money comes late', play: glad('w1', 'Money back. Fair') },
    { name: 'The bank says “paid” twice', play: glad('w1', 'One seat, one payment', sell) },
    { name: 'Somebody taps all day', play: glad('w2', 'Five minutes, then it’s my turn') },
  ],
  passed: 'A hold that ends by itself, and a second look when the money comes.',
  others: [
    {
      name: 'Also right: a job that clears old holds',
      text: 'It runs each minute. Nice for the picture of free seats. But still check the time when the money comes, since the job may be late.',
    },
  ],
  say: SAY,
  again: {
    title: 'Two seats together, or none',
    lead: 'Asha wants 5 and 6. Somebody else holds 6.',
    facts: [
      decide(
        'both',
        'She asks for 5 and 6.',
        [
          ['none', 'Look at both first, then hold both or none'],
          ['one', 'Hold 5, then try 6'],
        ],
        'none',
        'What happens to 5 when 6 says no?',
        {
          one: fail(0, 'Seat 5 is held, and nobody wants it alone.', 'Look at all, then change. You know it from the snack machine.', upset('w1', 'I wanted two!')), // prettier-ignore
        },
      ),
      decide(
        'end',
        'How many ends do the two seats have?',
        [
          ['one', 'One end for both'],
          ['two', 'One each, a second apart'],
        ],
        'one',
        'The money comes in exactly between the two.',
        {
          two: fail(1, 'She paid for two, and got seat 6 only.', 'What belongs together must end together.', upset('w1', 'And my friend?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Seat 6 is held', play: glad('w1', 'Then 7 and 8, please') },
      { name: 'The money comes in the last second', play: glad('w1', 'Both, or none') },
    ],
    passed: 'Together means: looked at together, held together, ended together.',
    say: SAY,
  },
};

export const movieBooking: Level = {
  id: '3.6',
  title: 'Movie booking',
  place: 'cinema',
  minutes: 50,
  fresh: 'Things that end by themselves',
  steps: [
    {
      type: 'read',
      title: 'A new question: “Design BookMyShow”',
      text: [
        '“People choose seats, pay, and get tickets.” The lock from the last level is held for a moment. But paying takes minutes. So we need something that lasts longer: a **hold**.',
      ],
      setup: clock('10:00'),
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Three questions',
      lead: 'Which answers change your classes?',
      pick: 3,
      own: { lead: 'First write one of your own.', compare: 'Would another answer change a class? Good.' },
      questions: [
        { ask: 'How long may someone hold a seat?', answer: 'Five minutes.', useful: true },
        { ask: 'Which films are shown?', answer: 'All kinds.', useful: false },
        {
          ask: 'Can the payment come late, or twice?',
          answer: 'Yes, both. Banks do that.',
          useful: true,
        },
        { ask: 'Do all seats cost the same?', answer: 'No, the back row costs more.', useful: true },
        { ask: 'Is there popcorn?', answer: 'Of course.', useful: false },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Asha taps on seat 5',
          question: 'What is it now?',
          options: [
            { label: 'held, for Asha, until 10:05', right: true },
            { label: 'booked', says: 'She hasn’t paid.' },
            { label: 'free', says: 'Then Ravi could take it while she pays.' },
          ],
        },
        {
          title: 'It is 10:06, and no money came',
          question: 'Ravi looks at seat 5. What does he see?',
          options: [
            { label: 'free: the hold has ended', right: true },
            { label: 'held for Asha', says: 'Until 10:05. Compare the end with the clock.' },
            {
              label: 'nothing, until a job cleans up',
              says: 'Why wait for a job? The end is written there.',
            },
          ],
          play: clock('10:06'),
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'Hold a seat',
      lead: '`now` comes in from outside. So a test can say “it is 10:06” and doesn’t have to wait.',
      code: 'synchronized boolean hold(int seat, String user, Instant now) {\n  if (booked.containsKey(seat)) return false;\n  Hold h = holds.get(seat);\n  if (h != null && [[0]])\n    return [[1]];\n  holds.put(seat, new Hold(user, now.plusSeconds(300)));\n  return true;\n}',
      gaps: [
        {
          options: [
            { code: 'h.endsAt.isAfter(now)', right: true, says: '' },
            { code: 'h.endsAt.isBefore(now)', says: 'That is a hold which is over.' },
            { code: 'h.user != null', says: 'Every hold has a user. The question is the time.' },
          ],
          means: 'There is a hold, and it is still alive.',
        },
        {
          options: [
            { code: 'false', says: 'Then Asha hears “no” about her own seat when she taps twice.' },
            { code: 'true', says: 'Then Ravi hears “yes” about Asha’s seat.' },
            { code: 'h.user.equals(user)', right: true, says: '' },
          ],
          means: 'Yes for its owner, no for all others. And the end stays where it was.',
        },
      ],
      done: 'An old hold needs no cleaning. The next one is simply written over it.',
    },
    {
      type: 'write',
      title: 'The money comes',
      lead: 'The seat is booked already. Say yes only if it was bought with this same payment. The number is in `paymentId`, and `booked.get(seat)` gives the one that bought it.',
      before: 'if (booked.containsKey(seat))',
      after: '',
      indent: '  ',
      accept: [
        /^return paymentId\.equals\(booked\.get\(seat\)\);$/,
        /^return booked\.get\(seat\)\.equals\(paymentId\);$/,
      ],
      slips: [
        {
          test: /==/,
          says: 'With texts, `==` asks if it is the same object. Use `equals` to compare the letters.',
        },
        { test: /^return (true|false)/, says: 'It depends: the same payment gets a yes, another one a no.' },
        { test: /^if/, says: 'You don’t need an `if`. `equals` is already a yes or no: return it.' },
        { test: /^(paymentId|booked)/, says: 'That is the right question. Now `return` the answer.' },
        { test: /\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'Compare two texts with `equals`, and return the result.',
      answer: 'return paymentId.equals(booked.get(seat));',
      means: 'The same message twice: yes again. Another payment for the same seat: no, so it is refunded.',
      play: glad('w1', 'Seat 5!', sell),
    },
    {
      type: 'work',
      title: 'Turn the clock',
      lead: 'Ten small tests play one evening. Write `hold` and `confirm`.',
      file,
      answer,
      word: 'CURTAIN',
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'The interviewer asks: “What if the payment is late?”',
      lead: 'Two or three sentences. What do you check, where, and what does it cost?',
      good: 'When the payment arrives I check the hold again, inside the show’s lock. If it has ended or is somebody else’s, I refuse and the money goes back. The cost is a refund now and then, but a seat is never sold twice and never blocked for hours.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A table for a guest who is late',
    lead: 'A restaurant keeps a table for 15 minutes. The guest calls: “The traffic! Ten minutes more?”',
    facts: [
      decide(
        'more',
        'When may the end be moved?',
        [
          ['alive', 'Only while the hold is still alive'],
          ['always', 'Always, a call is a call'],
        ],
        'alive',
        'What if other people sit there already?',
        {
          always: fail(0, 'Two families, one table.', 'The hold had ended, and the table was given away.', upset('w2', 'We are eating!')), // prettier-ignore
        },
        tiny(
          'You want to keep a library book longer.',
          ['Ask before it is due', 'Fine.'],
          ['Ask when somebody else has it', 'Too late.'],
        ),
      ),
      decide(
        'who',
        'Somebody calls and says: “Give me more time for table 4.”',
        [
          ['same', 'Only if it is the guest who has the hold'],
          ['any', 'Yes, they know the number of the table'],
        ],
        'same',
        'What did `hold` ask when somebody came a second time?',
        {
          any: fail(1, 'A stranger blocks tables by phone.', 'A hold belongs to somebody. Ask who it is.', upset('w1', 'I never called')), // prettier-ignore
        },
        tiny(
          'Someone wants your parcel.',
          ['Whose name is on it?', 'Good.'],
          ['They know the number, fine', 'And it’s gone.'],
        ),
      ),
    ],
    waves: [
      { name: 'The call comes after 20 minutes', play: glad('w2', 'We can stay') },
      { name: 'A stranger calls', play: glad('w1', 'Still my table') },
    ],
    passed: 'Only its owner, and only while it lives.',
    say: SAY,
  },
};
