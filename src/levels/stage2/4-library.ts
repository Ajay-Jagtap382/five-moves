import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, put, small, upset } from '../plays';

const takes = async (s: Stage) => {
  s.show('bk');
  await s.wait(600);
  s.say('asha', 'I’ll take this one');
  await s.wait(900);
};
const CARDS = [
  { id: 'Book', name: 'Book', note: 'one for each title' },
  { id: 'BookCopy', name: 'BookCopy', note: 'one for each paper copy' },
  { id: 'Loan', name: 'Loan', note: 'one each time a copy is lent' },
];
const SAY: Design['say'] = [
  { move: 'Break', claim: 'One Book object stands for five paper copies,', reason: 'so when Asha borrows one, Ravi is told there is none.' }, // prettier-ignore
  {
    move: 'Place',
    claim: '“On loan” belongs to BookCopy,',
    reason: 'because it is one for each paper copy.',
  },
  { move: 'Place', claim: 'Member and due date are on Loan,', reason: 'because they are about one time of lending.' }, // prettier-ignore
  {
    move: 'Explain',
    claim: 'I add BookCopy, because the title is one but the state is five. The cost is',
    reason: 'one more step to find a book.',
  },
];

const design: Design = {
  title: 'Now build it better',
  lead: 'Five facts, three cards. Ask each fact: one for each what?',
  cards: CARDS,
  facts: [
    put(
      'title',
      'title and writer',
      'Book',
      'Five copies, one cover text. How often do you want to type it?',
      {
        BookCopy: fail(
          2,
          'One copy has another title.',
          'It was typed five times, and one helper made a typo.',
          upset('ravi', '“Jva Basics”?'),
        ),
        Loan: fail(
          0,
          'A book that nobody borrowed has no title.',
          'It was written down only when somebody took it.',
          upset('ravi', 'What is this one?'),
        ),
      },
      small(
        'Five copies of one book. The writer’s name has a mistake.',
        ['On Book', 'correct it once', 'One title, one place.'],
        ['On each copy', 'correct it five times', 'And miss one.'],
      ),
    ),
    put(
      'loaned',
      'is it on loan?',
      'BookCopy',
      'Asha has one copy. How many answers do the five copies need?',
      {
        Book: fail(
          0,
          '“Taken”, and four stand on the shelf.',
          'One yes-or-no for five copies.',
          upset('ravi', 'But I can see four!', takes),
        ),
        Loan: fail(
          0,
          'To find a free copy you must read every loan.',
          'A copy that was never lent has no loan, so nothing says that it is free.',
          upset('ravi', 'Is there one or not?', takes),
        ),
      },
      small(
        'Two copies. Asha takes one.',
        ['One yes-or-no for each copy', '', 'One is gone, one is free.'],
        ['One for the title', '', 'Is it “taken” or “free”? Both would be wrong.'],
      ),
    ),
    put(
      'number',
      'number of the paper copy',
      'BookCopy',
      'A torn copy comes back. Which of the five was it?',
      {
        Book: fail(
          2,
          'Which one is torn?',
          'All five have the same number, so nobody can say.',
          upset('asha', 'It wasn’t me!'),
        ),
        Loan: fail(
          2,
          'Which one is torn?',
          'The number was invented anew with each loan.',
          upset('asha', 'It wasn’t me!'),
        ),
      },
      small(
        'Two copies. One comes back torn.',
        ['Each copy has a number', '', 'Copy 2 goes to be repaired.'],
        ['Only the title has one', '', 'Then both are torn, or none.'],
      ),
    ),
    put(
      'member',
      'who has it',
      'Loan',
      'Today Asha, next month Ravi. It is about one time.',
      {
        Book: fail(
          0,
          'Ravi took a copy, and Asha’s name was gone.',
          'One name for five copies.',
          upset('asha', 'I still have mine', takes),
        ),
        BookCopy: fail(
          1,
          'Who had it before Ravi? Nobody knows.',
          'The name was overwritten each time. The office asks about last month.',
          upset('ravi', 'It was torn before me!'),
        ),
      },
      small(
        'One copy, lent twelve times this year. The office wants the list.',
        ['Twelve loans', 'each with a name', 'Nothing is overwritten.'],
        ['One name on the copy', '', 'Only the last one is left.'],
      ),
    ),
    put(
      'due',
      'when it must come back',
      'Loan',
      'The same copy has another date each time.',
      {
        Book: fail(
          0,
          'All five must come back on the same day.',
          'One date for five copies.',
          upset('asha', 'I just got it!', takes),
        ),
        BookCopy: fail(
          1,
          'Was he late last month? Nobody knows.',
          'The next loan wrote over the date.',
          upset('ravi', 'I was in time'),
        ),
      },
      small(
        'It is lent on the 1st and again on the 20th.',
        ['One date for each loan', '', 'Two times, two dates.'],
        ['One date on the copy', '', 'The first one is gone.'],
      ),
    ),
  ],
  waves: [
    { name: 'Two people want the same title', play: glad('ravi', 'One for you, one for me', takes) },
    { name: 'The office asks about last month', play: glad('asha', 'It’s all written down') },
    { name: 'A torn copy comes back', play: glad('ravi', 'Number 2, to be repaired') },
  ],
  passed:
    'One Book has many BookCopies. That is called **one-to-many**. Whenever people say one word for two things, look for this.',
  say: SAY,
  again: {
    title: 'A hotel has ten rooms of one kind',
    lead: 'All are called “double room”. One is being painted.',
    cards: [
      { id: 'RoomKind', name: 'RoomKind', note: '“double room”' },
      { id: 'Room', name: 'Room', note: 'one for each door' },
      { id: 'Stay', name: 'Stay', note: 'one for each guest’s visit' },
    ],
    facts: [
      put('beds', 'number of beds', 'RoomKind', 'It is the same for all ten.', {
        Room: fail(
          2,
          'Room 7 says three beds.',
          'Typed ten times, one typo.',
          upset('ravi', 'Where is the third?'),
        ),
        Stay: fail(0, 'An empty room has no beds.', 'It was written down only when a guest came.', upset('asha', 'Do I fit in?')), // prettier-ignore
      }),
      put('paint', 'is it being painted?', 'Room', 'One of ten. Which one?', {
        RoomKind: fail(1, 'Ten rooms are closed for one pot of paint.', 'One yes-or-no for all ten.', upset('ravi', 'No room at all?')), // prettier-ignore
        Stay: fail(1, 'A guest got the wet room.', 'It has no guest, so nothing said that it is closed.', upset('ravi', 'It smells')), // prettier-ignore
      }),
      put('guest', 'name of the guest', 'Stay', 'Tonight Asha, tomorrow Ravi.', {
        RoomKind: fail(
          0,
          'Ten rooms, one guest.',
          'One name for all of them.',
          upset('asha', 'I booked too'),
        ),
        Room: fail(2, 'Who left the umbrella last week?', 'The new name wrote over the old one.', upset('ravi', 'Not mine')), // prettier-ignore
      }),
    ],
    waves: [
      { name: 'Two guests, the same kind', play: glad('asha', 'Room 4, thanks') },
      { name: 'Room 9 is being painted', play: glad('ravi', 'Room 5 is fine') },
      { name: 'Somebody asks about last week', play: glad('asha', 'It was the guest of the 12th') },
    ],
    passed: 'The same three again: the kind, the thing itself, and the time somebody uses it.',
    say: SAY,
  },
};

export const library: Level = {
  id: '2.4',
  title: 'Library',
  place: 'books',
  minutes: 25,
  fresh: 'One title, many copies: one-to-many',
  steps: [
    {
      type: 'read',
      title: '“Taken”, says the computer. Four copies stand on the shelf',
      text: [
        'This time the design is not yours. Somebody else made it, and you play the interviewer.',
        'It has two classes: **Book** with a title and `isBorrowed`, and **Member** with a name and a phone number.',
      ],
      setup: upset('ravi', 'But I can see four!', takes),
      next: 'Attack it',
    },
    {
      type: 'pick',
      move: 'Break',
      title: 'Which attack breaks Book?',
      lead: 'Good interviewers try the same few on every design. Learn to do it to your own, before they do.',
      options: [
        {
          label: 'Change: “add the writer’s name”',
          says: 'One more fact, one small edit. The design stands.',
        },
        {
          label: 'Crowd: two people want the same title',
          right: true,
          says: 'It hits. Asha borrows one copy, and Ravi is told no, beside four others.',
          play: upset('ravi', 'But I can see four!', takes),
        },
        {
          label: 'Crash: the computer restarts',
          says: 'It forgets everything. But that is so for every class here, until we save it somewhere.',
        },
      ],
    },
    {
      type: 'pick',
      title: 'What is “borrowed” one for each of?',
      options: [
        { label: 'each title', says: 'That is what they have now. Five copies, one answer.' },
        { label: 'each member', says: 'A member can have three books at home.' },
        {
          label: 'each paper copy',
          right: true,
          says: 'So it needs a class of its own. We call it BookCopy.',
        },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Ravi asks for a title',
          question: 'What do we look for?',
          options: [
            { label: 'a copy of it that is free', right: true },
            { label: 'the title', says: 'We have the title. Is one of its copies here?' },
            { label: 'who had it last', says: 'He doesn’t care.' },
          ],
        },
        {
          title: 'He takes copy 3 home',
          question: 'What do we write down for this one time?',
          options: [
            { label: 'which copy, who, until when', right: true },
            { label: 'who', says: 'And which of the five did he take?' },
            { label: 'title and writer', says: 'Those are the same for everybody.' },
          ],
          play: (s) => s.show('bk'),
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'Lend a copy',
      lead: 'Find the first free copy, and lend it in the same step.',
      code: 'Optional<Loan> lend(String member, LocalDate due) {\n  for ([[0]] c : copies)\n    if (c.isFree()) {\n      [[1]]\n      return Optional.of(new Loan(c, member, due));\n    }\n  return Optional.empty();\n}',
      gaps: [
        {
          options: [
            { code: 'Book', says: 'We are inside Book. What does its list hold?' },
            { code: 'BookCopy', right: true, says: '' },
            { code: 'Loan', says: 'There are no loans yet. We are making one.' },
          ],
          means: 'One title walks through its paper copies.',
        },
        {
          options: [
            { code: 'c.lend();', right: true, says: '' },
            { code: 'copies.remove(c);', says: 'Then the library has forgotten that it owns this copy.' },
            { code: 'c.giveBack();', says: 'It is here already.' },
          ],
          means: 'From now on this copy is not free. The other four are.',
        },
      ],
      done: '“Find” and “take” belong together, like at the parking gate.',
    },
    {
      type: 'write',
      title: 'Is it free?',
      lead: 'Each copy has a private fact `boolean onLoan`. Write the line for `isFree()`. `!` means “not”, as in TypeScript.',
      before: 'boolean isFree() {',
      after: '}',
      indent: '  ',
      accept: [
        /^return!(this\.)?onLoan;$/,
        /^return (this\.)?onLoan==false;$/,
        /^return (this\.)?onLoan!=true;$/,
      ],
      slips: [
        { test: /^return onLoan;?$/, says: 'That is the opposite. On loan means: not free.' },
        { test: /^!onLoan;?$/, says: 'Right thought. Give it back with `return`.' },
        { test: /onLoan=(true|false)/, says: 'One `=` changes it. We only want to look.' },
        { test: /^if/, says: 'You don’t need an if. `!onLoan` is already yes or no.' },
        { test: /onLoan$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'It is free when it is not on loan. `return`, then `!`, then the fact.',
      answer: 'return !onLoan;',
      means: 'One fact is enough. “Free” is worked out from it, so the two can never disagree.',
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'pick',
      title: 'Somebody says: “just count the free ones”',
      lead: 'Book gets a number, `freeCopies`, and no BookCopy. What breaks it?',
      options: [
        { label: 'Two people borrow at once', says: 'The number goes down twice. That still works.' },
        {
          label: 'A torn copy comes back',
          right: true,
          says: 'Which one? A number can’t say. For chairs a count is fine. For things that you must tell apart, it isn’t.',
        },
        { label: 'A new title arrives', says: 'It gets its own number. That works.' },
      ],
    },
  ],
  twin: {
    title: 'The same room, two nights',
    lead: 'Asha books room 4 for Friday. Ravi wants room 4 for Saturday.',
    facts: [
      decide(
        'taken',
        '“Taken” is one for each what?',
        [
          ['night', 'Each room and each night'],
          ['room', 'Each room'],
          ['guest', 'Each guest'],
        ],
        'night',
        'Friday yes, Saturday no. Can one yes-or-no say that?',
        {
          room: fail(0, 'Ravi can’t book Saturday.', 'The room said “taken”, because of Friday.', upset('ravi', 'She leaves on Saturday!')), // prettier-ignore
          guest: fail(1, 'Two families in room 4.', 'Each guest was asked, and nobody asked the room.', upset('asha', 'Who are you?')), // prettier-ignore
        },
        small(
          'Room 4: Friday Asha, Saturday nobody.',
          ['One answer for each night', '', 'Friday yes, Saturday no.'],
          ['One answer for the room', '', 'Yes or no? Both are wrong.'],
        ),
      ),
      decide(
        'where',
        'So where do we find out if a night is free?',
        [
          ['stays', 'In the stays: is there one for this room on this night?'],
          ['flag', 'In a “free” on Room that somebody sets each morning'],
        ],
        'stays',
        'The stays already know who comes when.',
        {
          flag: fail(2, 'On Friday evening it can’t say anything about Sunday.', 'A “free” for today knows only today.', upset('ravi', 'And on Sunday?')), // prettier-ignore
        },
        small(
          'Someone asks in May about a night in July.',
          ['Look at the bookings for July', '', 'They are already there.'],
          ['Look at the room now', '', 'It knows only today.'],
        ),
      ),
    ],
    waves: [
      { name: 'Two guests, one night after the other', play: glad('ravi', 'Saturday is mine') },
      { name: 'Two guests, the same night', play: glad('asha', 'Sorry, that one is gone') },
      { name: 'Someone books for July', play: glad('ravi', 'See you in July') },
    ],
    passed:
      '“Taken” is no fact of the room. It is one for each room and night, so it comes from the bookings.',
    say: SAY,
  },
};
