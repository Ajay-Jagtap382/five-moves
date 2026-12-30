import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { fail, glad, put, small, upset } from '../plays';

const drivesIn = async (s: Stage) => {
  s.hide('bar');
  await s.wait(250);
  s.move('new', 0, -2.4, 0, 700);
  await s.wait(700);
  s.move('new', 1.85, -5.9, 0, 900);
  await s.wait(900);
  s.show('bar');
};
const weekend = async (s: Stage) => {
  s.text('price', '₹60');
  await s.wait(700);
};
const opened = async (s: Stage) => {
  await weekend(s);
  s.show('open');
  await s.wait(500);
};
const crash = async (s: Stage) => {
  s.hide('bar');
  s.move('new', 0.6, -5.4, 0, 900);
  await s.wait(850);
  s.bump(['new', 'c3']);
  s.show('bar');
};

const CARDS = [
  { id: 'ParkingLot', name: 'ParkingLot', note: 'one for the whole place' },
  { id: 'Spot', name: 'Spot', note: 'one for each space' },
  { id: 'Ticket', name: 'Ticket', note: 'one for each visit' },
  { id: 'PriceRule', name: 'PriceRule', note: 'a slot: weekday, weekend' },
];

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Which vehicles, how many gates, and do prices change?' },
  { move: 'Follow', claim: 'A car comes, a space is found, a ticket is given, it leaves, it pays.' },
  {
    move: 'Place',
    claim: 'Spot knows if it is free, and Ticket knows when it came in,',
    reason: 'because one is about the space and one about the visit.',
  },
  { move: 'Break', claim: 'A ticket works once,', reason: 'or it would free another car’s space.' },
  {
    move: 'Explain',
    claim: 'The price is a slot, because it changes most. The cost is',
    reason: 'one class for each rule.',
  },
];

const design: Design = {
  title: 'Your parking lot',
  lead: 'Four classes, five facts. Two of them sound as if they belong to the ticket.',
  cards: CARDS,
  facts: [
    put(
      'free',
      'is it free?',
      'Spot',
      'The car has left, and its ticket with it. Who knows that the space is free?',
      {
        Ticket: fail(
          1,
          'Two cars in one space.',
          'An old ticket said “free”, and another car was standing there.',
          upset('ravi', 'That’s my space!', crash),
        ),
        ParkingLot: fail(
          0,
          'One space is free, and the sign says “full”.',
          'One yes-or-no for the whole place. Four spaces need four.',
          upset('asha', 'I can see a free one'),
        ),
        PriceRule: fail(0, 'The price knows who parks.', 'A price rule only works out money.', upset('asha', 'Is it full or not?')), // prettier-ignore
      },
      small(
        'One space. Car 1 leaves with its ticket. Car 2 comes.',
        ['Ask the space', '', 'It stays, whoever leaves.'],
        ['Ask the ticket', '', 'It is on its way home, in a pocket.'],
      ),
    ),
    put(
      'type',
      'for bikes or for cars',
      'Spot',
      'It is painted on the ground. What else stays on the ground?',
      {
        Ticket: fail(
          0,
          'A car was sent to a bike space.',
          'Nobody knows what a space is for until somebody has a ticket for it. That is too late.',
          upset('asha', 'I don’t fit'),
        ),
        ParkingLot: fail(0, 'All spaces are for cars now.', 'The place had room for one kind.', upset('ravi', 'And my bike?')), // prettier-ignore
        PriceRule: fail(0, 'The price knows the ground.', 'A price rule only works out money.', upset('ravi', 'And my bike?')), // prettier-ignore
      },
      small(
        'Three spaces for bikes, twenty for cars.',
        ['Written on each space', '', 'So you can look for a free one that fits.'],
        ['Written on each ticket', '', 'Before the car has one, nobody can choose.'],
      ),
    ),
    put(
      'in',
      'when it came in',
      'Ticket',
      'The space is used five times a day. How many times of arrival is that?',
      {
        Spot: fail(
          1,
          'She pays for somebody else’s morning.',
          'The space still had the time of the car before.',
          upset('asha', 'I came at two!'),
        ),
        ParkingLot: fail(
          0,
          'Everybody came at the same time.',
          'One time for the whole place, and forty cars.',
          upset('asha', 'I came at two!'),
        ),
        PriceRule: fail(2, 'The new rule forgot when she came.', 'Rules are changed. The visit goes on.', upset('asha', 'I came at two!')), // prettier-ignore
      },
      small(
        'One space, three cars a day, one after the other.',
        ['A time on each ticket', 'three times', 'One visit, one time.'],
        ['A time on the space', 'one time', 'The last car wipes out the others.'],
      ),
    ),
    put(
      'used',
      'was it used before?',
      'Ticket',
      'Somebody shows a ticket from last week. Who can tell?',
      {
        Spot: fail(
          1,
          'The old ticket opened the gate.',
          'The space can only say “I am taken”. It doesn’t know by which ticket.',
          upset('ravi', 'Who let my car out?'),
        ),
        ParkingLot: fail(
          1,
          'After the first car, no ticket works.',
          'One “used” for the whole place.',
          upset('asha', 'Mine is new!'),
        ),
        PriceRule: fail(1, 'The old ticket opened the gate.', 'A price rule doesn’t look at tickets twice.', upset('ravi', 'Who let my car out?')), // prettier-ignore
      },
      small(
        'A ticket was used at noon. At two, somebody shows it again.',
        ['The ticket says “used”', '', 'The gate stays shut.'],
        ['Nobody knows', '', 'The gate opens, and frees a space where a car stands.'],
      ),
    ),
    put(
      'price',
      'how to work out the price',
      'PriceRule',
      'What changes more often here: how cars park, or what it costs?',
      {
        ParkingLot: fail(
          2,
          'ParkingLot was opened for a new price.',
          'While it was open, somebody broke the part that finds a space.',
          upset('asha', 'Now the gate is stuck', opened),
        ),
        Ticket: fail(
          2,
          'Old tickets have the old price.',
          'The rule was copied into every ticket. Forty of them are out there.',
          upset('ravi', '₹40 or ₹60?', weekend),
        ),
        Spot: fail(2, 'Twenty-three spaces to change.', 'Each space had its own copy of the rule.', upset('ravi', '₹40 or ₹60?', weekend)), // prettier-ignore
      },
      small(
        'The weekend price starts on Saturday. Which design opens fewer old classes?',
        ['A slot for the rule', 'opens none', 'One new class, and nothing old is touched.'],
        ['The rule inside ParkingLot', 'opens one', 'And with it the code that finds a space.'],
      ),
    ),
  ],
  waves: [
    { name: 'A full Sunday', play: glad('asha', 'The last free one', drivesIn) },
    { name: 'An old ticket is used again', play: glad('ravi', 'It only works once') },
    { name: 'Weekend prices', play: glad('asha', '₹60, as it says', weekend) },
  ],
  passed:
    'A rule in a slot, so that you can swap it, is called the **Strategy pattern**. You did it before, with the payments.',
  others: [
    {
      name: 'Also right: one more rule that chooses by date',
      text: 'It holds the weekday and the weekend rule and picks one for each hour. One class more, and a night from Friday to Saturday is priced right.',
    },
  ],
  say: SAY,
  again: {
    title: 'A cycle stand, and a lost ticket',
    lead: 'The first half hour is free. And Ravi has lost his ticket.',
    cards: CARDS.slice(1),
    facts: [
      put(
        'half',
        'the first half hour is free',
        'PriceRule',
        'Is that about the place, the visit or the money?',
        {
          Spot: fail(0, 'Some spaces are free, some aren’t.', 'It was written on each space, and two were forgotten.', upset('asha', 'Why do I pay?')), // prettier-ignore
          Ticket: fail(0, 'Yesterday’s tickets don’t know it.', 'It was written on new tickets only.', upset('asha', 'Why do I pay?')), // prettier-ignore
        },
      ),
      put(
        'cycle',
        'number of the cycle',
        'Ticket',
        'Ravi has nothing but his cycle. How do you find his visit?',
        {
          Spot: fail(1, 'He says 12, and space 12 had three cycles today.', 'The number belongs to a visit, with a time.', upset('ravi', 'I came at two!')), // prettier-ignore
          PriceRule: fail(1, 'The price rule keeps a list of cycles.', 'It has one job, and it isn’t this.', upset('ravi', 'So where is mine?')), // prettier-ignore
        },
      ),
      put(
        'fee',
        'what a lost ticket costs',
        'PriceRule',
        'It is money. What do we do with money that changes?',
        {
          Spot: fail(2, 'Another fee, another twenty changes.', 'Each space had its own copy.', upset('ravi', '₹50 or ₹20?')), // prettier-ignore
          Ticket: fail(2, 'The fee is written on the ticket he lost.', 'So nobody can read it.', upset('ravi', 'Funny')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Twenty minutes', play: glad('asha', 'Free!') },
      { name: 'Ravi lost his ticket', play: glad('ravi', 'You found it by its number') },
      { name: 'The fee for lost tickets changes', play: glad('ravi', 'Fair enough') },
    ],
    passed:
      'The free half hour is one new price rule. A lost ticket is a price too, and a way to find the visit by the number of the cycle.',
    say: SAY,
  },
};

export const parkingLot: Level = {
  id: '2.3',
  title: 'Parking lot',
  place: 'parking',
  minutes: 30,
  fresh: 'Strategy: a slot for a rule that changes',
  steps: [
    {
      type: 'read',
      title: '“Weekend prices start on Saturday”',
      text: [
        'It is Thursday. The last time somebody changed a price here, the gate stayed shut for a day.',
        '“Design a parking lot” is a well-known interview question. After this level you have an answer of your own.',
      ],
      setup: weekend,
    },
    {
      type: 'pick',
      title: 'What do you do first?',
      options: [
        {
          label: 'Name the classes',
          says: 'Floors? Trucks? Three gates? You would name classes for a place you don’t know.',
        },
        { label: 'Ask what kind of place it is', right: true, says: 'Yes. And say why you ask.' },
        { label: 'Start with the price', says: 'It is the loud part. First find out what else there is.' },
      ],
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
        { ask: 'Which vehicles come?', answer: 'Bikes and cars.', useful: true },
        { ask: 'Do prices change?', answer: 'All the time. That is why you are here.', useful: true },
        { ask: 'Who built the place?', answer: 'My uncle.', useful: false },
        { ask: 'How many gates are there?', answer: 'One. Maybe two next year.', useful: true },
        { ask: 'Are there trees?', answer: 'Two.', useful: false },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'A car stands at the gate',
          question: 'What must we find before the gate opens?',
          options: [
            { label: 'a free space that fits', right: true },
            { label: 'the driver’s name', says: 'Nobody needs it here.' },
            { label: 'the price', says: 'We don’t know yet how long it stays.' },
          ],
        },
        {
          title: 'It drives in',
          question: 'What do we write down for this visit?',
          options: [
            { label: 'the space and the time', right: true },
            { label: 'only the time', says: 'And which space is free again when it leaves?' },
            { label: 'the colour of the car', says: 'It changes neither the space nor the price.' },
          ],
          play: drivesIn,
        },
        {
          title: 'It leaves',
          question: 'Three things happen. The ticket is used up, the price is worked out, and?',
          options: [
            { label: 'the space is free again', right: true },
            { label: 'the gate is painted', says: 'Not every time.' },
            { label: 'the ticket goes back in the machine', says: 'Somebody would use it again.' },
          ],
          play: async (s) => {
            s.hide('bar');
            s.move('new', 0, 0, 0, 1);
            await s.wait(500);
            s.show('bar');
          },
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'New Java: a box that may be empty',
      text: [
        'The place can be full. Then there is no ticket. `Optional<Ticket>` is a box with one ticket or nothing in it.',
        '`Optional.of(ticket)` is a full box, `Optional.empty()` an empty one. In TypeScript you would write `Ticket | undefined`.',
        'One trap: for text, Java compares with `a.equals(b)`. `==` asks if both are the same object, and that is often false for the same words.',
      ],
    },
    {
      type: 'code',
      title: 'A car wants in',
      lead: 'Look at each space. Take the first that fits.',
      code: 'Optional<Ticket> enter(String type, LocalDateTime now) {\n  for (Spot s : spots)\n    if (s.fits(type)) {\n      [[0]]\n      return Optional.of(new Ticket(s, now));\n    }\n  return [[1]];\n}',
      gaps: [
        {
          options: [
            { code: 's.take();', right: true, says: '' },
            { code: 's.leave();', says: 'Then it stays free, and the next car gets it too.' },
            { code: 'rule.price(now, now);', says: 'The price comes when it leaves.' },
          ],
          means: 'The space is taken in the same moment. The next car finds another one.',
        },
        {
          options: [
            { code: 'null', says: 'It would work, until somebody forgets to check. The box reminds them.' },
            { code: 'new Ticket(null, now)', says: 'A ticket for no space? The gate would open.' },
            { code: 'Optional.empty()', right: true, says: '' },
          ],
          means: 'Full. The gate stays shut, before anybody gets a ticket.',
        },
      ],
      done: 'With two gates, looking and taking must be one step that nobody can interrupt. That is for stage 3. In an interview, say it already.',
    },
    {
      type: 'write',
      title: 'The slot',
      lead: 'Write the one line inside the slot. The method is called `price`, gets `LocalDateTime in` and `LocalDateTime out`, and gives a whole number.',
      before: 'interface PriceRule {',
      after: '}',
      indent: '  ',
      accept: [/^(public )?int price\(LocalDateTime in,LocalDateTime out\);$/],
      slips: [
        { test: /\{/, says: 'A slot only promises. No body, just a `;`.' },
        {
          test: /int hours|long hours/,
          says: 'A number of hours can’t tell a Saturday from a Monday. Hand in both times.',
        },
        { test: /^price\(/, says: 'What does it give back? A whole number, so `int` in front.' },
        { test: /^void price/, says: '`void` gives nothing back. We need the price.' },
        { test: /in:LocalDateTime/, says: 'In Java the type stands in front: `LocalDateTime in`.' },
        { test: /\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'What it gives back, its name, and in brackets the two times, each with its type in front.',
      answer: 'int price(LocalDateTime in, LocalDateTime out);',
      means: 'Weekday, weekend, members, lost tickets: every price fits in here.',
      play: glad('asha', 'Saturday can come', weekend),
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'explain',
      title: 'In your own words',
      lead: 'The interviewer asks: “Why isn’t the price simply a method of ParkingLot?” Write two sentences. Name the cost too.',
      good: 'Prices change much more often than the way cars park, so I keep the rule in a slot and swap it without opening ParkingLot. The cost is one small class for each rule, and one more place to look when I read the code.',
    },
  ],
  twin: {
    title: 'A cycle stand has members',
    lead: 'Members pay by the month. All others pay by the hour.',
    cards: [
      { id: 'Stand', name: 'Stand', note: 'one for the whole place' },
      { id: 'Ticket', name: 'Ticket', note: 'one for each visit' },
      { id: 'PriceRule', name: 'PriceRule', note: 'a slot' },
    ],
    facts: [
      put(
        'zero',
        'members pay ₹0 for an hour',
        'PriceRule',
        'It is a way to work out a price. Where do those live?',
        {
          Stand: fail(0, 'Stand was opened, with an if.', 'Next month comes a price for students. One more if.', upset('asha', 'And students?')), // prettier-ignore
          Ticket: fail(0, 'Each ticket works out its own price.', 'The rule is copied into every ticket that is out there.', upset('asha', 'Mine is an old one')), // prettier-ignore
        },
        small(
          'A new way to pay arrives. What do you write?',
          ['One more price rule', 'it answers 0', 'Nothing old is opened.'],
          ['An if in the stand', '', 'And the next one, and the next one.'],
        ),
      ),
      put(
        'kind',
        'is this visit by a member?',
        'Ticket',
        'Asha is a member, Ravi isn’t. Both are here now.',
        {
          Stand: fail(1, 'Everybody is a member now.', 'One yes-or-no for the whole place.', upset('ravi', 'I’m not, but thanks')), // prettier-ignore
          PriceRule: fail(1, 'The price of Ravi made Asha pay.', 'One rule is used for all visits. It must not remember one of them.', upset('asha', 'I’m a member!')), // prettier-ignore
        },
        small(
          'Two people, two kinds of visit, at the same time.',
          ['On each ticket', '', 'One visit, one kind.'],
          ['On the stand', '', 'It would be true for both.'],
        ),
      ),
      put(
        'count',
        'how many cycles are here',
        'Stand',
        'It is one number for the whole place.',
        {
          Ticket: fail(2, 'Ten tickets, ten different numbers.', 'Each ticket knew the number from when it was made.', upset('ravi', 'Is it full?')), // prettier-ignore
          PriceRule: fail(
            2,
            'The price rule counts cycles.',
            'It has one job.',
            upset('ravi', 'Is it full?'),
          ),
        },
        small(
          'The sign at the gate says “3 free”. Who tells it?',
          ['The stand', '', 'It sees all of them.'],
          ['A ticket', '', 'It only knows itself.'],
        ),
      ),
    ],
    waves: [
      { name: 'A price for members, then for students', play: glad('asha', '₹0 for me') },
      { name: 'A member and a guest at once', play: glad('ravi', '₹20, right') },
      { name: 'It is nearly full', play: glad('ravi', 'Three free') },
    ],
    passed: 'One more price rule that answers 0. The ticket says which rule counts for this visit.',
    say: SAY,
  },
};
