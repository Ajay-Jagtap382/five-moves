import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, small, upset } from '../plays';

const truck = async (s: Stage) => {
  s.hide('c3', 'bar');
  await s.wait(300);
  s.show('truck');
  await s.wait(700);
  s.show('bar');
};
const squeezed = async (s: Stage) => {
  s.hide('bar');
  s.show('truck');
  await s.wait(300);
  s.bump(['truck', 'c3']);
  await s.wait(700);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Which kinds come in, and what differs? Only the size.' },
  { move: 'Follow', claim: 'A vehicle arrives, is created, gets a space that fits.' },
  { move: 'Place', claim: 'Creating has one owner,', reason: 'because the rules for it change together.' },
  { move: 'Break', claim: 'A bus is one new line', reason: 'in one place.' },
  {
    move: 'Explain',
    claim: 'A factory. The cost is one more stop when I read the code,',
    reason: 'and it is opened for each new kind.',
  },
];

const design: Design = {
  title: 'Nine places make a vehicle',
  lead: 'The gate, the app, the night guard, the tests … each writes `new Vehicle(…)` a little differently.',
  facts: [
    decide(
      'where',
      'Who makes vehicles from now on?',
      [
        ['factory', 'One class, VehicleFactory, and all nine ask it'],
        ['repair', 'All nine, after each is repaired'],
        ['lot', 'A factory that also finds the space'],
      ],
      'factory',
      'What if a tenth place forgets the size? You know this from the two jumps.',
      {
        repair: fail(
          2,
          'The tenth place forgot the size.',
          'One rule in ten places. It is DRY again, only larger.',
          upset('ravi', 'My truck got a bike space', squeezed),
        ),
        lot: fail(
          1,
          'A new kind arrives, and the parking broke.',
          'Two reasons to open one class: how to make a vehicle, and how to find a space.',
          upset('asha', 'I only came to park', squeezed),
        ),
      },
      small(
        'Three shops each mix the same red paint. One day the recipe changes.',
        ['One mixes, all three buy there', '', 'One recipe, changed once.'],
        ['Each changes its recipe', '', 'One of the three reds is different.'],
      ),
    ),
    decide(
      'size',
      'A truck needs three spaces. Who knows that?',
      [
        ['inside', 'The factory puts the size into each vehicle'],
        ['ask', 'Whoever asks for a truck hands the size in'],
        ['ifs', 'The parking lot asks: is it a truck?'],
      ],
      'inside',
      'Should the night guard have to know how long a truck is?',
      {
        ask: fail(
          0,
          'The night guard wrote 2.',
          'Nine places hand in the size, and one of them is wrong.',
          upset('ravi', 'It’s longer than that', squeezed),
        ),
        ifs: fail(
          1,
          'The bus got one space.',
          'The lot knew trucks by name. For a bus it had no if.',
          upset('asha', 'My bus!', squeezed),
        ),
      },
      small(
        'You order a large pizza.',
        ['The kitchen knows how wide “large” is', '', 'You say the name, they know the size.'],
        ['You say “38 centimetres”', '', 'And if you say 83?'],
      ),
    ),
    decide(
      'colour',
      'Red cars, blue cars, white trucks. How do we make them?',
      [
        ['fact', 'Colour is a fact, or we leave it out'],
        ['class', 'RedCar, BlueCar, WhiteTruck'],
      ],
      'fact',
      'What does a red car do differently?',
      {
        class: fail(
          1,
          'Twelve classes, and a bus needs three more.',
          'A colour changes nothing about how a car parks. It needs no class.',
          upset('asha', 'Mine is green. Now what?'),
        ),
      },
      small(
        'A shirt in five colours and three sizes.',
        ['One class with two facts', '', 'New colour? One new value.'],
        ['Fifteen classes', '', 'New colour? Three more.'],
      ),
    ),
  ],
  waves: [
    { name: 'A truck arrives', play: glad('ravi', 'Three spaces, perfect', truck) },
    { name: 'Next month: a bus', play: glad('asha', 'One new line', truck) },
    { name: 'Somebody writes a tenth place', play: glad('ravi', 'It asked the factory', truck) },
  ],
  passed:
    'One place that creates is called a **Factory**. Whoever needs a vehicle says what kind, and gets it ready to use.',
  others: [
    {
      name: 'Also right: a Map from name to size',
      text: 'For fifty kinds, a map is easier to read than fifty cases. For four, the switch is.',
    },
  ],
  say: SAY,
  again: {
    title: 'A document maker',
    lead: 'It makes a PDF, a sheet or a slide. PDF and sheet have a page size, a slide doesn’t.',
    facts: [
      decide(
        'page',
        'Where does the page size go?',
        [
          ['branch', 'Only the PDF and sheet lines of the factory give one'],
          ['all', 'Every document has a page size'],
        ],
        'branch',
        'What would you write there for a slide?',
        {
          all: fail(0, 'A slide on A4 paper.', 'Every document had to have a page size, so somebody invented one.', upset('asha', 'It’s cut off!')), // prettier-ignore
        },
      ),
      decide(
        'country',
        'Some countries use A4, others Letter. Who tells the factory?',
        [
          ['hand', 'Whoever asks hands the country in'],
          ['nine', 'Each place chooses the size itself'],
        ],
        'hand',
        'How many places should know that rule?',
        {
          nine: fail(1, 'The night report came out in the wrong size.', 'One of nine places didn’t know the rule.', upset('ravi', 'It doesn’t fit the folder')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Somebody makes a slide', play: glad('asha', 'It fills the screen') },
      { name: 'An office in another country', play: glad('ravi', 'It fits the folder') },
    ],
    passed: 'The factory gives each kind what it needs, and nothing that it doesn’t.',
    say: SAY,
  },
};

export const vehicleFactory: Level = {
  id: '2.7',
  title: 'Parking lot returns',
  place: 'parking',
  minutes: 20,
  fresh: 'Factory: one place that creates',
  steps: [
    {
      type: 'read',
      title: '“The truck got a car’s space”',
      text: [
        'Your parking lot is a success. Now trucks and electric cars come too.',
        'But vehicles are made in nine places of the code, and one of them forgot that a truck needs three spaces.',
      ],
      setup: upset('ravi', 'It doesn’t fit!', squeezed),
    },
    {
      type: 'pick',
      title: 'You find the place that forgot. What now?',
      options: [
        { label: 'Repair that one line', says: 'Today it works. Next month somebody writes a tenth place.' },
        {
          label: 'Ask why nine places have to know the size',
          right: true,
          says: 'That is the real fault. The missing number was only how it showed.',
        },
        {
          label: 'Write a comment: “don’t forget the size!”',
          says: 'Whoever writes the tenth place won’t read it.',
        },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'A truck comes to the gate',
          question: 'What does the gate really know?',
          options: [
            { label: 'the kind and the number plate', right: true },
            { label: 'how many spaces a truck needs', says: 'Must every guard at every gate know that?' },
          ],
          play: async (s) => {
            await s.wait(300);
            s.say('asha', 'A truck!');
          },
        },
        {
          title: 'It needs a space',
          question: 'What does the parking lot need to know?',
          options: [
            { label: 'how many spaces in a row', right: true },
            { label: 'that it is a truck', says: 'Then it needs an if for each kind. A number is enough.' },
            { label: 'the colour', says: 'It doesn’t matter for a space.' },
          ],
          play: truck,
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'New Java: switch, throw and static',
      text: [
        '`switch (type)` gives one answer for each case. The new form with `->` needs no `break`.',
        '`throw new IllegalArgumentException(…)` stops here with an error. That is right for something that must never happen, like a kind nobody knows.',
        '`static` means: it belongs to the class. You call it without an object: `VehicleFactory.create(…)`.',
      ],
    },
    {
      type: 'code',
      title: 'The factory',
      lead: 'Four kinds today. What does an unknown kind get?',
      code: 'static Vehicle create(String type, String number) {\n  return switch (type) {\n    case "bike", "car", "electric" -> new Vehicle(type, number, 1);\n    case "truck" -> new Vehicle(type, number, [[0]]);\n    default -> [[1]];\n  };\n}',
      gaps: [
        {
          options: [
            { code: '1', says: 'That was the fault: the truck got a car’s space.' },
            { code: '3', right: true, says: '' },
            { code: 'number', says: 'That is the number plate.' },
          ],
          means: 'Written once. No other place needs to know it.',
        },
        {
          options: [
            {
              code: 'new Vehicle(type, number, 1)',
              says: 'Then “trukc” is a small vehicle, and nobody sees the typo.',
            },
            { code: 'null', says: 'The error comes later, somewhere else, and is hard to find.' },
            { code: 'throw new IllegalArgumentException(type)', right: true, says: '' },
          ],
          means: 'It stops at once, at the place where the fault is.',
        },
      ],
      done: 'A “no” that happens every day gets `false`. A thing that must never happen gets an error. You now know both.',
    },
    {
      type: 'write',
      title: 'Next month: a bus',
      lead: 'A bus needs four spaces. Write its one line for the `switch`.',
      before: '    case "truck" -> new Vehicle(type, number, 3);',
      after: '    default -> …',
      indent: '    ',
      accept: [/^case"bus"->new Vehicle\(type,number,4\);$/],
      slips: [
        { test: /^case'bus'/, says: 'Java writes text in double quotes: `"bus"`.' },
        { test: /^case bus/, says: '`bus` is a text, so it needs quotes: `"bus"`.' },
        { test: /=>/, says: 'In Java the arrow is `->`.' },
        { test: /^case"bus":/, says: 'That is the old form, and it needs a `break`. Here we write `->`.' },
        { test: /->Vehicle/, says: 'A new object needs the word `new`.' },
        { test: /\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'Copy the shape of the truck. Another name, another number.',
      answer: 'case "bus" -> new Vehicle(type, number, 4);',
      means: 'One line in one place, and all nine can make a bus.',
      play: glad('asha', 'That was quick', truck),
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'pick',
      title: 'An electric car needs a charger',
      lead: 'Is that also only a line in the factory?',
      options: [
        {
          label: 'No, the lot needs spaces of that kind too',
          right: true,
          says: 'Right. A new size changes only the factory. A new need also changes the place. Say that before the interviewer does.',
        },
        {
          label: 'Yes, one line is enough',
          says: 'It would be made well, and then it would find no charger.',
        },
      ],
    },
  ],
  twin: {
    title: 'A sweet shop packs boxes',
    lead: 'Small, large and festival boxes. The counter, the phone orders and the web shop all make them.',
    facts: [
      decide(
        'who',
        'Who knows that a festival box has a ribbon and 24 sweets?',
        [
          ['one', 'One BoxMaker, and all three ask it'],
          ['three', 'Counter, phone and web, each of them'],
        ],
        'one',
        'Next year it is 30 sweets. How many places change?',
        {
          three: fail(0, 'The web shop still packs 24.', 'One rule in three places, and one was forgotten.', upset('asha', 'Six are missing')), // prettier-ignore
        },
        small(
          'One rule, three places. It changes every year.',
          ['Write it once', '', 'Changed once, right everywhere.'],
          ['Write it three times', '', 'Changed twice, wrong once.'],
        ),
      ),
      decide(
        'typo',
        'Somebody orders a “lareg” box.',
        [
          ['stop', 'An error at once: unknown box'],
          ['small', 'It becomes a small one'],
        ],
        'stop',
        'When do you want to find out about the typo?',
        {
          small: fail(1, 'A wedding got one small box.', 'The typo was hidden, and found by the guests.', upset('ravi', 'For 200 people?')), // prettier-ignore
        },
        small(
          'You dial a wrong number.',
          ['“This number doesn’t exist”', '', 'You see it and dial again.'],
          ['Somebody else picks up', '', 'You tell them everything.'],
        ),
      ),
    ],
    waves: [
      { name: 'The festival box gets bigger', play: glad('asha', '30, everywhere') },
      { name: 'A typo in an order', play: glad('ravi', 'It told me at once') },
    ],
    passed: 'One place that creates, and it is strict about names it doesn’t know.',
    say: SAY,
  },
};
